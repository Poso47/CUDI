// ---------- Hochwasser (Spielart 4): 3 Minuten aufbauen, 3 Minuten angreifen, 2 Minuten Flut ----------
// Aufbauen und Angreifen laufen wie das normale Duell, nur schneller. In der Flut rechnet jedes Gerät das Wasser in seinem eigenen Nest:
// Regen läuft durch den Eingang und fließt nach der Form des Nests. Trägerinnen, Königin und Kriegerinnen laufen auf das gemeinsame Feld aus 07gc-mitte.js.
// Dort sinkt das Land, trocken bleibt nur der Hügel in der Mitte. Wessen Königin ertrinkt oder fällt, verliert. Leben beide, zählen die geretteten Larven.
const FL = {bau:117, angriff:234, ende:312, marsch:9, bauen:4, brut:3, lauf:1.5, ernte:3, eile:1.55, futter:240, chit:20, K:4, ein:.21, koen:42, nass:4, qhp:430, larve:16, zaeh:2.2, platz:22};
const flutAn = () => DU.mo === 4 && mitteAn(), flutPh = () => G.t < FL.bau ? 1 : G.t < FL.angriff ? 2 : 3, flutZeit = () => flutAn() && G.t >= FL.angriff;
const feldAn = () => DU.mo > 1 && (DU.mo < 4 || flutZeit()), flutMehr = k => flutAn() ? FL[k] : belBaut() ? BL.mehr[k] : duelOn() && DU.mo < 2 ? DUEL_MEHR[k] : 1;   // schneller graben, brüten, laufen
const FLN = ['','Aufbauen','Angreifen','Hochwasser'];
function flutStart(c){ const N = NW*FL.K*NH*FL.K; c.food += FL.futter; c.rev.qf = c.food; c.mat.chit += FL.chit; c.maxHp = c.hp = Math.round(c.maxHp*FL.zaeh); G.fl = {M:new Float32Array(N), O:new Uint8Array(N), ver:-1, nass:new Float32Array(NW*NH), ph:1, weg:0, nr:0, los:0, raus:false, wx:[]}; Object.assign(DU.me,{rs:[], rest:0}); G.rain.next = 1e9; }
// ---------- Wasser im eigenen Nest: fallen, sonst in der Reihe ausgleichen ----------
const FLW = NW*FL.K, FLH = NH*FL.K, flFest = (F,a) => a+FLW >= F.M.length || !F.O[a+FLW] || F.M[a+FLW] > .96;
function flutOffen(c,F){ F.ver = c.nest.ver; const N = c.nest.t; for (let j=0;j<FLH;j++) for (let i=0;i<FLW;i++){ const a = j*FLW+i; F.O[a] = N[((j/FL.K)|0)*NW+((i/FL.K)|0)] === 0 ? 1 : 0; if (!F.O[a]) F.M[a] = 0; } }
function flutWasser(F,ein){
  const M = F.M, O = F.O, m = (NW>>1)*FL.K+(FL.K>>1); for (const q of [-1,0]) if (O[m+q]) M[m+q] = Math.min(1,M[m+q]+ein);
  for (let a=M.length-FLW-1;a>=0;a--) if (M[a] > 0 && O[a+FLW]){ const f = Math.min(M[a],1-M[a+FLW]); if (f > 0){ M[a] -= f; M[a+FLW] += f; } }
  for (let j=FLH-1;j>=0;j--) for (let i=0;i<FLW;i++){ const a = j*FLW+i; if (!O[a] || M[a] < .02 || !flFest(F,a)) continue; let u = i, s = M[a]; while (u+1 < FLW && O[j*FLW+u+1] && M[j*FLW+u+1] >= .02 && flFest(F,j*FLW+u+1)) s += M[j*FLW+(++u)];
    let l = i, r = u; if (s/(u-i+1) > .16){ if (l > 0 && O[j*FLW+l-1]) s += M[j*FLW+(--l)]; if (r+1 < FLW && O[j*FLW+r+1]) s += M[j*FLW+(++r)]; } const d = s/(r-l+1); for (let k=l;k<=r;k++) M[j*FLW+k] += (d-M[j*FLW+k])*.3; i = u+1; } }
function flutNass(F){ F.nass.fill(0); for (let a=0;a<F.M.length;a++) if (F.M[a] > .02) F.nass[((a/FLW/FL.K)|0)*NW+((a%FLW)/FL.K|0)] += F.M[a]/(FL.K*FL.K); }
const flNass = i => G.fl ? G.fl.nass[i] : 0, flutTempo = a => !flutAn() ? belBaut() ? BL.mehr.lauf : 1 : a.inn && flNass(a.inn.i) > .6 ? .6 : FL.lauf, flKoen = c => queenTiles(c).reduce((s,i) => s+flNass(i),0)/4;
// ---------- Ablauf im eigenen Nest ----------
function flutStep(c,dt){
  const F = G.fl, R = c.rev, m = DU.me, ph = flutPh(); if (!F) return;
  if (ph !== F.ph){ F.ph = ph; if (ph === 2){ toast('Ab jetzt darfst du angreifen. Noch '+sek(FL.angriff-FL.bau)+' Sekunden bis zum Hochwasser.','danger'); alarm('now'); } else flutLos(c,F); revHud(); }
  if (ph === 2 && !F.warn && G.t > FL.angriff-20){ F.warn = 1; toast('Dunkle Wolken! In '+sek(20)+' Sekunden kommt das Hochwasser.','rain'); alarm('soon'); }
  if (ph < 3) return; G.rain.on = true; G.rain.end = G.t+9; if (F.ver !== c.nest.ver) flutOffen(c,F); const auf = Math.min(1,(G.t-FL.angriff)/14); for (let k=0;k<2;k++) flutWasser(F,FL.ein*auf); if (G.steps%6 === 0) flutNass(F);
  let tot = 0; for (const b of R.brood){ const w = b.car ? 0 : flNass(b.i); b.nass = w > .55 ? (b.nass || 0)+dt : 0; if (b.nass > FL.nass){ b.out = true; tot++; } } if (tot){ F.weg += tot; F.tot = (F.tot || 0)+tot; R.brood = R.brood.filter(b => !b.out); } if (F.tot && G.t-(F.totT || -99) > 7){ F.totT = G.t; toast(F.tot+(F.tot > 1 ? ' Larven sind' : ' Larve ist')+' ertrunken.','danger'); F.tot = 0; }
  for (const a of c.ants) if (a.inn && !a.dead && flNass(a.inn.i) > .9){ a.hp -= a.maxHp*.035*dt; if (a.hp <= 0){ a.dead = true; c.st.lost++; dropBrood(c,a); } }
  for (const u of R.inv) if (u.hp > 0 && (F.raus || flNass(u.inn.i) > .8)){ u.hp -= u.maxHp*.09*dt; if (u.hp <= 0) invDead(c,u); }
  if (!F.raus){ const Z = R.zug, w = Z && Z.flut ? 0 : flKoen(c); if (w > .7){ c.hp -= c.maxHp*.05*dt; c.lastHit = G.t; F.ertr = 1; if (G.t-(F.qT || -99) > 8){ F.qT = G.t; toast('Die Königin steht im Wasser!','danger'); alarm('queen'); } } if (!Z && (F.ruf || w > .45 || G.t > FL.angriff+FL.koen)) flutKoen(c); }
  m.rest = R.brood.length;
}
function flutLos(c,F){   // die Flut beginnt: Arbeit fallen lassen, alle Brut wird tragbar
  const R = c.rev, q = queenTiles(c); toast('Hochwasser! Rettet die Larven auf den Hügel in der Mitte.','danger'); alarm('now'); sfx('thud',.8); R.zug = null; R.q.length = 0; for (const a of c.ants){ a.zug = null; if (a.job || a.load) dropBrood(c,a); a.trg = null; }
  const soll = 4+Math.round(brutCap(c)*.5), art = artFuer(c,'sammeln'), W = zTiles(c,BRUT); for (let k=R.brood.length;k<soll;k++) R.brood.push({sp:art, t:.32+hash2(k,1,1)*.3, home:!W.length, i:W.length ? W[k%W.length] : q[2], car:null});   // jede Brutstätte ist zur Flut wenigstens halb voll: Wer mehr baut, hat mehr zu retten
  R.brood.forEach((b,k) => { b.car = null; if (b.home){ b.home = false; b.i = q[2+k%2]; } b.sl = b.sl ?? k; }); F.ges = R.brood.length; closeModal(); if (view !== 'under'){ setView('under'); } camAuto = true;
}
function flutKoen(c){   // die Königin läuft durch die Gänge hinaus, mit demselben Lauf wie beim Umzug
  const R = c.rev, q = c.chambers[0], Q = queenTiles(c), d = flow(c,'ent',[ENT0()]); let i = Q.slice().sort((a,b) => d[a]-d[b])[0]; if (d[i] < 0) return; const W = [i]; while (d[i] > 0) W.push(i = nb4(i).find(j => d[j] === d[i]-1));
  const P = [[q.gx+1,q.gy+1.48],...W.filter(j => !Q.includes(j)).map(j => [j%NW+.5,(j/NW|0)+.5]),[(NW>>1)+.5,-.7]], S = [0]; for (let k=1;k<P.length;k++) S.push(S[k-1]+Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1])); for (const a of c.ants) a.zug = null;
  R.zug = {flut:1, alt:{...q}, Q, W, P, S, L:S[S.length-1], s:0, t0:G.t, geht:G.t, fl:P[1][0] >= q.gx+1 ? 1 : -1, ph:0, v:1.15, qf:0, eier:[], an:0, F:[], rest:0, ende:0}; toast('Die Königin verlässt das Nest. Beschütze sie!','danger'); flutKnopf();
}
function flutZug(c,dt){ const Z = c.rev.zug, o = zugOrt(Z,Z.s), n = o[1] > 0 ? flNass(nIdx(Math.min(NW-1,o[0]|0),o[1]|0)) : 0, v = Z.v*(n > .6 ? .55 : 1); if (n > .8){ c.hp -= c.maxHp*.03*dt; G.fl.ertr = 1; } Z.s += v*dt; Z.ph += v*dt; if (Z.s < Z.L) return;
  c.rev.zug = null; G.fl.raus = true; c.flq = 1; flutRaus(c,{k:'',h:Math.max(.05,c.hp/c.maxHp),f:1,l:9}); toast('Deine Königin ist draußen und läuft zum Hügel.','good'); if (view === 'under') setView('mitte'); }
function flutRaus(c,o){ const m = DU.me; m.rs = [...(m.rs || []),{id:++G.fl.nr, r:m.r, k:o.k, h:Math.round(o.h*100)/100, f:Math.round(o.f*100)/100, l:o.l}].slice(-40); }
function flutLauf(a,k){   // jede Ameise im Nest während der Flut. Tiefste und nasseste Kammern zuerst
  const c = a.c, R = c.rev, F = G.fl; if (!flutZeit()) return false; const ent = flow(c,'ent',[ENT0()]), kampf = a.task === 'kampf' || a.task === 'wache', hinaus = l => { const r = go(a,ent,k); if (a.egg) a.egg.i = a.inn.i; if (!r) return; if (a.egg) R.brood = R.brood.filter(b => b !== a.egg); flutRaus(c,{k:a.sp, h:Math.max(.1,a.hp/a.maxHp), f:warF(a.sp), l}); a.load = a.egg = null; a.dead = true; };
  if (isW(a.sp)) return false; if (a.load === 'egg' && a.egg && a.egg.car === a){ hinaus(a.egg.t < .3 ? 1 : a.egg.t < .7 ? 2 : 3); return true; }
  if (a.load || a.job){ dropBrood(c,a); } if (a.carry) a.carry = 0;
  if (kampf){ if (F.raus) hinaus(0); else amble(a,[],k,c); return true; }
  if (!a.flz || a.flz.car || !R.brood.includes(a.flz) || a.flz.fl !== a){ a.flz = null; let best = -1e9; for (const b of R.brood) if (!b.car && (!b.fl || b.fl === a || b.fl.dead || b.fl.flz !== b) && ent[b.i] >= 0){ const w = flNass(b.i)*60+((b.i/NW)|0)*4-tdist(a.inn.i,b.i); if (w > best){ best = w; a.flz = b; } } if (a.flz) a.flz.fl = a; }
  if (a.flz){ const r = go(a,zuFeld(c,a.flz.i),k); if (r === null) a.flz = null; else if (r){ const b = a.flz; b.car = a; b.home = false; a.load = 'egg'; a.egg = b; a.flz = null; tuSag(a,'auf','egg'); } return true; }
  hinaus(0); return true;
}
// ---------- Das Feld: Land als Höhe, das Wasser steigt für beide gleich ----------
const FLK = [[0,0,330,1],[260,60,150,.62],[470,-20,140,.5],[680,30,135,.5],[1000,0,170,.55],[420,-250,95,.34],[700,250,100,.34],[120,330,80,.3]];
const flHoehe = (x,y) => { const d = Math.abs(x-MI.mx), e = y-MI.hy; let s = 0; for (const [u,v,r,h] of FLK) s += h*Math.exp(-((d-u)**2+((e-v)*1.35)**2)/(r*r)*1.25); return s+.022*Math.sin(d*.021+y*.013)+.018*Math.sin(y*.04-d*.017); };
const flPegel = t => { const u = Math.max(0,Math.min(1,(t-FL.angriff)/(FL.ende-FL.angriff-6))); return -.12+.84*u; }, flTief = (x,y,t = G.t) => flPegel(t)-flHoehe(x,y);
const flLager = s => ({x:MI.mx+(s ? 78 : -78), y:MI.hy});
function flutRein(M,s,o){
  if (o.l === 9){ const hp = FL.qhp; M.u.push({i:M.nr++, s, k:'', q:1, f:1, x:MI.hx[s]+(s ? -70 : 70), y:MI.hy, a:s ? Math.PI : 0, hp:hp*o.h, mx:hp, d:5, v:27*FL.eile, z:0, g:'q', cd:0, ak:0, l:0}); M.f.q[s] = 1; return; }
  miRein(M,s,o); const u = M.u[M.u.length-1]; u.v *= FL.eile; u.l = o.l; }
function flutFeld(dt){   // nur auf dem Gerät des Eröffnenden
  const M = G.mi, S = [DU.me,DU.peer]; if (M.e || !flutZeit()) return; const F = M.f = M.f || {q:[0,0], lv:[], id:[0,0], weg:[0,0]};
  for (const s of [0,1]){ for (const o of S[s].rs || []) if (o.r === S[0].r && o.id > F.id[s]){ F.id[s] = o.id; M.q[s].push(o); } for (const o of S[s].out) if (o.r === S[0].r && o.id > M.last[s]){ M.last[s] = o.id; if (o.feld) for (const [k,n,h,f] of o.l) for (let i=0;i<n && M.q[s].length < 60;i++) M.q[s].push({k,h,f,l:0}); }
    const n = M.u.filter(u => u.s === s).length; M.on[s] -= dt; if (M.q[s].length && M.on[s] <= 0){ let j = M.q[s].findIndex(o => o.l === 9); if (j < 0) j = M.q[s].findIndex(o => o.l); if (j < 0 && n < FL.platz) j = 0; if (j >= 0 && (n < FL.platz || M.q[s][j].l === 9 || n < FL.platz+4 && M.q[s][j].l)){ M.on[s] = .3; flutRein(M,s,M.q[s].splice(j,1)[0]); } }
    const B = S[s].mb; if (B && B.n > (M.ord[s] ? M.ord[s].n : 0)) M.ord[s] = {n:B.n, x:s ? MI.W-B.x : B.x, y:B.y, bis:G.t+5}; }
  const zurueck = flPegel(G.t) < .3; for (const u of M.u) if (!u.heim && !u.l && !u.q) u.pl = 0; const nr = [0,0]; for (const u of M.u) if (!u.heim && !u.l && !u.q) u.pl = nr[u.s]++;
  M.rum = !M.rum; for (const u of M.rum ? M.u.slice().reverse() : M.u.slice()){ if (u.hp <= 0) continue; u.cd -= dt; const s = u.s, sg = s ? -1 : 1, L = flLager(s), tief = flTief(u.x,u.y), v = u.v*(tief > .1 ? .5 : tief > 0 ? .74 : 1), geg = z => z.s !== s, O = M.ord[s], tk = S[s].mb ? S[s].mb.t : 0; u.t = tief > .1 ? 1 : 0; if (u.t) u.hp -= u.mx*(u.q ? .02 : .045)*dt;
    if (u.heim){ if (miLauf(u,MI.hx[s],MI.hy,v*1.1,dt,20)) u.weg = 1; continue; }
    if (u.q){ const z = miNah(M.u,u.x,u.y,38,geg); if (z && Math.abs(u.x-L.x) < 60) miBiss(M,u,z,0,dt); else miLauf(u,L.x-sg*24,L.y-34,v,dt,5); continue; }
    if (u.l){ const n = F.lv.filter(l => l.s === s).length, x = L.x-sg*((n%6)*15-30), y = L.y+22+((n/6|0)%4)*14; if (miLauf(u,x,y,v,dt,16)){ F.lv.push({s,x,y,h:FL.larve,st:u.l}); u.l = 0; if (S[s].rest > 0 && zurueck) u.heim = 1; } continue; }
    const kampf = u.g === 'kri' || u.g === 'spa'; if (O && G.t < O.bis && kampf){ const z = miNah(M.u,u.x,u.y,30,geg); if (z) miBiss(M,u,z,v,dt); else miLauf(u,O.x+(u.i*37)%60-30,O.y+(u.i*53)%60-30,v,dt,6); continue; }
    if (kampf && tk){ const z = miNah(M.u,u.x,u.y,60,geg) || miNah(M.u,u.x,u.y,420,z => geg(z) && (z.l || z.q)) || miNah(M.u,u.x,u.y,240,geg); if (z){ miBiss(M,u,z,v,dt); continue; } let l = null, q = 1e9; for (const w of F.lv) if (w.s !== s){ const d = Math.hypot(w.x-u.x,w.y-u.y); if (d < q){ q = d; l = w; } } if (l){ if (q > 26) miLauf(u,l.x,l.y,v,dt,20); else { u.ak = 1; if (u.cd <= 0){ u.cd = .85; l.h -= u.d*.5; } } continue; } miLauf(u,flLager(1-s).x+sg*30,MI.hy+(u.pl%5-2)*24,v,dt,8); continue; }
    const Q = M.u.find(z => z.q && z.s === s && z.hp > 0), k0 = Q || L, z = miNah(M.u,u.x,u.y,kampf ? 120 : 46,geg) || kampf && miNah(M.u,k0.x,k0.y,150,geg) || kampf && miNah(M.u,L.x,L.y+30,130,geg); if (z){ miBiss(M,u,z,v,dt); continue; }
    const w = u.pl*2.4, r = 50+Math.floor(u.pl/7)*24; if (Q && kampf && Math.abs(Q.x-L.x) > 70) miLauf(u,Q.x+Math.cos(w)*r,Q.y+Math.sin(w)*r*.75,v,dt,7); else miLauf(u,L.x+sg*(34+(u.pl/6|0)*18),L.y+(u.pl%6-2.5)*25,v,dt,7); }
  const A = M.u; for (let i=0;i<A.length;i++) for (let j=i+1;j<A.length;j++){ const a = A[i], b = A[j], dx = b.x-a.x, dy = b.y-a.y, r = (a.q ? 30 : 16)+(b.q ? 30 : 16), d = Math.hypot(dx,dy) || .1; if (d < r){ const q = (r-d)/d*.4, fa = a.q ? .15 : 1, fb = b.q ? .15 : 1; a.x -= dx*q*fa; a.y -= dy*q*fa; b.x += dx*q*fb; b.y += dy*q*fb; } }
  for (const u of M.u) if (u.hp <= 0){ if (u.l) F.weg[u.s]++; if (u.q) F.q[u.s] = 2; } for (const l of F.lv) if (l.h <= 0) F.weg[l.s]++; F.lv = F.lv.filter(l => l.h > 0);
  for (const u of M.u) if (u.weg) miHeim(M,u); M.u = M.u.filter(u => u.hp > 0 && !u.weg);
  if (F.q[0] === 2 || F.q[1] === 2) M.e = F.q[0] === F.q[1] ? 3 : F.q[0] === 2 ? 2 : 1;
  else if (G.t >= FL.ende+1.5){ const [a,b] = F.q, n = s => F.lv.filter(l => l.s === s).length, d = n(0)-n(1); M.e = a !== b ? a ? 1 : 2 : !a ? 3 : d > 0 ? 1 : d < 0 ? 2 : 3; M.uhr = 1; }
  if (M.e) M.et = G.t;
}
const flPack = M => M.f ? {q:M.f.q.slice(), w:M.f.weg.slice(), lv:M.f.lv.map(l => [l.s,Math.round(l.x),Math.round(l.y),Math.round(l.h/FL.larve*9),l.st])} : null;
const flSauber = f => f && typeof f === 'object' ? {q:[0,1].map(i => num(f.q && f.q[i],0,2)|0), w:[0,1].map(i => num(f.w && f.w[i],0,99)|0), lv:(Array.isArray(f.lv) ? f.lv.slice(0,80) : []).map(l => [0,1,2,3,4].map(i => num(Array.isArray(l) ? l[i] : 0,0,[1,MI.W,MI.H,9,3][i])|0))} : null;
const rsSauber = l => (Array.isArray(l) ? l.slice(-40) : []).map(o => ({id:num(o && o.id,0,1e5)|0, r:num(o && o.r,0,999)|0, k:String(o && o.k || '').slice(0,40), h:num(o && o.h,.05,1), f:num(o && o.f,1,3), l:o && o.l === 9 ? 9 : num(o && o.l,0,3)|0})).filter(o => o.l === 9 || Object.hasOwn(NATUR,o.k));
const flLarven = (T,s) => T && T.f ? T.f.lv.filter(l => l[0] === s).length : 0;
function flutMeld(M,T){ const A = M.T, i = miIch(); if (!A || !A.f || !T.f) return; const w = DU.peer.name; if (T.f.q[1-i] === 1 && !A.f.q[1-i]) toast('Die Königin von '+w+' ist draußen!','danger'); for (const s of [0,1]) for (const n of [5,10,15,20,25]) if (flLarven(A,s) < n && flLarven(T,s) >= n) toast(s === i ? n+' Larven sind auf dem Hügel.' : w+' hat '+n+' Larven gerettet.',s === i ? 'good' : 'danger'); }
const flutText = how => { const w = DU.peer ? DU.peer.name : 'Gegner', T = G.mi.T, i = miIch(), a = flLarven(T,i), b = flLarven(T,1-i), n = x => x === 1 ? 'eine Larve' : x+' Larven', tot = s => T.f && T.f.q[s] !== 1;
  return how === 'draw' ? T.h && !tot(0) ? `Beide Königinnen leben, beide Völker retteten ${n(a)}.` : 'Beide Königinnen sind verloren.' : how === 'win' ? tot(1-i) ? T.h ? 'Die Königin von '+w+' kam nicht aus dem Wasser.' : 'Die gegnerische Königin ist gefallen.' : `Beide Königinnen leben. Du hast ${n(a)} gerettet, ${w} ${n(b)}.` : tot(i) ? T.h ? 'Deine Königin kam nicht aus dem Wasser.' : 'Deine Königin ist gefallen.' : `Beide Königinnen leben. ${w} rettete ${n(b)}, du ${n(a)}.`; };
// ---------- Anzeige ----------
function flutKnopf(){ const b = $('btnKoen'); if (!b) return; const an = flutZeit() && G.fl && !G.fl.raus && !(G.colonies[0].rev.zug && G.colonies[0].rev.zug.flut) && duelOn(); $('app').classList.toggle('flkoen',!!an); }
$('btnKoen').addEventListener('click', () => { if (flutZeit() && G.fl && !G.fl.raus){ G.fl.ruf = 1; sfx('click',.4); } });
function flutHud(){ const T = G.mi.T, i = miIch(), ph = flutPh(), r = Math.max(0,[0,FL.bau,FL.angriff,FL.ende][ph]-G.t), me = DU.me || {}, p = DU.peer || {}, w = s => ph < 3 ? `<b>${Math.round(s === i ? me.hp ?? 100 : p.hp ?? 100)} %</b>` : `<b>${flLarven(T,s)}</b>`, bild = sym(ph < 3 ? 'krone' : 'brut').replace('class="sy"','class="sy spl"');
  return `<span class="rk"><b>Du</b>${bild}${w(i)}</span><span class="ru ph ${r < 13 ? 'eng' : ''}"><b>${fmtT(r)}</b><small>${FLN[ph]}</small></span><span class="rk">${w(1-i)}${bild}<b>${esc(p.name || 'Gegner')}</b></span>`; }
const flutInfo = () => { const p = DU.peer, ph = flutPh(), w = DU.inc.find(w => !w.in), F = G.fl; return ph < 3 ? `<span>${esc(p.name)}: <b>${p.pop}</b> Ameisen</span>${w ? `<span class="a">Angriff in ${Math.max(0,Math.ceil((w.at-G.t)/TEMPO))} s</span>` : ''}${DU.lost ? '<span class="a">Verbindung unterbrochen</span>' : ''}` : `<span>Noch im Nest: <b>${G.colonies[0].rev.brood.length}</b></span>${F.weg ? `<span class="a">Ertrunken: ${F.weg}</span>` : ''}`; };
// ---------- Zeichnen: Wasser im Nest ----------
function flutNest(c,L,tt){
  if (!flutZeit() || !G.fl || !NEST.p) return; const F = G.fl, {ox,oy} = L, ts = NB, S = ts/FL.K, x = ctx, M = F.M, O = F.O, P = new Path2D(), R = new Path2D(), D = new Path2D(), fall = []; let n = 0;
  const top = new Float32Array(FLW).fill(-1); for (let j=0;j<FLH;j++) for (let i=0;i<FLW;i++){ const a = j*FLW+i; if (M[a] < .02 || !O[a]) continue; n++; if (!flFest(F,a)){ if (M[a] > .03) fall.push(i,j,M[a]); continue; }
    const frei_ = j === 0 || M[a-FLW] < .02 || !O[a-FLW], voll = frei_ && O[a-FLW] !== 0 ? M[a] : 1, y = (j+1-voll)*S, l = O[a-1] ? 0 : S*1.3, r = O[a+1] ? 0 : S*1.3, u = a+FLW < M.length && O[a+FLW] ? .6 : S*1.3; P.rect(i*S-l,y,S+l+r+.6,(j+1)*S-y+u);
    if (frei_ && O[a-FLW]){ const nb = k => { const b = a+k; if (!O[b]) return y; return M[b] >= .02 && flFest(F,b) && (M[b-FLW] < .02 || !O[b-FLW]) ? (y+(j+1-M[b])*S)/2 : y; }, wl = Math.sin(tt*2.6+i*.5)*S*.07; R.moveTo(i*S-l,nb(-1)+wl); R.lineTo(i*S+S/2,y+wl); R.lineTo((i+1)*S+r,nb(1)+wl); } }
  if (!n) return; x.save(); x.translate(ox,oy); x.scale(L.ts/NB,L.ts/NB); x.clip(NEST.p); const g = x.createLinearGradient(0,0,0,NH*NB); g.addColorStop(0,'rgba(58,146,172,.8)'); g.addColorStop(1,'rgba(22,78,122,.88)');
  const Fa = new Path2D(), wo = (j,k) => (Math.sin(j*.62-tt*11+k*2.1)*.2+Math.sin(j*.23-tt*6+k)*.26)*S; for (let k=0;k<fall.length;){ const j = fall[k+1], i0 = fall[k]; let i1 = i0; k += 3; while (k < fall.length && fall[k+1] === j && fall[k] === i1+1){ i1 = fall[k]; k += 3; } const a = i0*S, b = (i1+1)*S; Fa.moveTo(a+wo(j,0),j*S-.6); Fa.lineTo(b+wo(j,1),j*S-.6); Fa.lineTo(b+wo(j+1,1),(j+1)*S+.6); Fa.lineTo(a+wo(j+1,0),(j+1)*S+.6); Fa.closePath(); }   // der Strahl schwingt, kein gerader Balken
  x.strokeStyle = '#12303f'; x.lineWidth = ts*.09; x.lineJoin = 'round'; x.stroke(Fa); x.fillStyle = '#6fbecb'; x.fill(Fa);
  x.strokeStyle = 'rgba(232,252,248,.9)'; x.lineWidth = Math.max(1,S*.17); x.lineCap = 'round'; x.beginPath(); for (let k=0;k<fall.length;k+=3){ const i = fall[k], j = fall[k+1], q = (j+i*2.7-tt*17)%4; if ((q < 0 ? q+4 : q) < 2.1){ const a = (i+.3+hash2(i,2,5)*.4)*S+Math.sin(tt*9+j*.4)*S*.08; x.moveTo(a,j*S); x.lineTo(a,(j+1)*S); } } x.stroke();
  x.fillStyle = g; x.fill(P); x.strokeStyle = '#12303f'; x.lineWidth = Math.max(2,ts*.075); x.lineJoin = 'round'; x.stroke(R); x.translate(0,ts*.06); x.strokeStyle = '#c9f0ec'; x.lineWidth = Math.max(1.4,ts*.05); x.stroke(R); x.translate(0,-ts*.06);
  for (let k=0;k<fall.length;k+=3){ const i = fall[k], j = fall[k+1], b = (j+1)*FLW+i; if (O[b] && flFest(F,b)) for (let q=0;q<3;q++){ const u = (tt*2.2+hash2(i,q,3))%1, a = (i+.5)*S+(hash2(i,q,9)-.5)*S*7*u, y = (j+1)*S-Math.sin(u*3.14)*S*(1+hash2(i,q,4)*1.6), r = S*.2*(1-u*.5); x.fillStyle = '#12303f'; x.beginPath(); x.arc(a,y,r+1,0,7); x.fill(); x.fillStyle = '#d6f5f0'; x.beginPath(); x.arc(a,y,r,0,7); x.fill(); } }
  for (const [f,e] of [['#12303f',2.4],['#d6f5f0',0]]){ x.fillStyle = f; x.beginPath(); for (let k=0;k<fall.length;k+=3){ const i = fall[k], j = fall[k+1], b = (j+1)*FLW+i; if (!O[b] || !flFest(F,b)) continue; const w = S*(.62+.2*Math.sin(tt*13+i*2)), a = (i+.5+Math.sin(tt*7+i)*.3)*S, y = (j+1)*S-S*.1; x.moveTo(a+w*1.5+e,y); x.ellipse(a,y,w*1.5+e,w*.7+e,0,0,7); } x.fill(); }   // Schaum, wo der Strahl auftrifft
  for (let k=0;k<26;k++){ const i = (hash2(k,1,7)*FLW)|0, j = (((hash2(k,2,7)-tt*.045*(1+k%3))%1+1)%1*FLH)|0, a = j*FLW+i; if (M[a] > .97 && j > 0 && M[a-FLW] > .97){ x.strokeStyle = 'rgba(206,240,240,.6)'; x.lineWidth = 1.2; x.beginPath(); x.arc((i+.5)*S+Math.sin(tt*2+k)*2,j*S,1.6+k%3,0,7); x.stroke(); } } x.restore();
  x.save(); x.beginPath(); x.rect(0,0,VW,Math.max(0,oy)); x.clip(); flutRegen(x,tt,VW,Math.max(1,oy),.8); x.restore();
}
function flutRegen(x,tt,w,h,al){ x.strokeStyle = `rgba(214,238,244,${al*.62})`; x.lineWidth = 1.5; x.lineCap = 'round'; x.beginPath(); const n = Math.min(80,w*h/3200+12); for (let i=0;i<n;i++){ const v = .8+hash2(i,2,4)*.6, a = hash2(i,1,3)*(w+60), b = ((hash2(i,3,5)*(h+40)+tt*v*620)%(h+40))-20, l = 10+hash2(i,4,2)*10; x.moveTo(a-b*.12,b); x.lineTo(a-b*.12-l*.14,b+l); } x.stroke(); }
// ---------- Zeichnen: steigendes Wasser auf dem Feld ----------
const FLB = {cv:null, h:null, p:-9, w:1040, hh:360};
function flutSee(x){   // Höhen einmal rechnen, dann nur bei neuem Pegel neu einfärben
  const W = FLB.w, H = FLB.hh; if (!FLB.cv){ const [c,y] = mkCv(W,H); FLB.cv = c; FLB.x = y; FLB.I = y.createImageData(W,H); FLB.h = new Float32Array(W*H); for (let j=0;j<H;j++) for (let i=0;i<W;i++) FLB.h[j*W+i] = flHoehe((i+.5)*MI.W/W,(j+.5)*MI.H/H); }
  const p = flPegel(G.t); if (p <= -.12) return; if (Math.abs(p-FLB.p) > .0035){ FLB.p = p; const d = FLB.I.data; for (let a=0,q=0;a<W*H;a++,q+=4){ const t = p-FLB.h[a]; if (t < -.012){ d[q+3] = 0; continue; }
      const f = Math.max(0,Math.min(1,(t-.002)/.007)), k = Math.max(0,Math.min(1,(t-.03)/.1)), m = Math.min(1,Math.max(0,t)/.6), g = Math.max(0,Math.min(1,(t-.026)/.012)), R = 214-96*g-84*k-12*m, V = 244-48*g-76*k-24*m, B = 238-36*g-46*k-14*m;   // dunkler Rand, heller Saum, flach, tief: weich ineinander
      d[q] = 24+(R-24)*f; d[q+1] = 38+(V-38)*f; d[q+2] = 34+(B-34)*f; d[q+3] = 240*Math.min(1,(t+.012)/.01); } FLB.x.putImageData(FLB.I,0,0); }
  x.imageSmoothingEnabled = true; x.drawImage(FLB.cv,0,0,MI.W,MI.H);
}
function flutWellen(x,tt,l,r){ for (let i=0;i<150;i++){ const w = 34+hash2(i,3,8)*62, a = hash2(i,1,8)*MI.W+Math.sin(tt*.5+i)*12, b = hash2(i,2,8)*MI.H; if (a+w < l || a > r || flTief(a+w/2,b) < .12 || flTief(a,b) < .08 || flTief(a+w,b) < .08) continue; x.fillStyle = i%2 ? 'rgba(200,240,236,.3)' : 'rgba(8,38,70,.24)'; x.beginPath(); x.moveTo(a,b); x.quadraticCurveTo(a+w*.5,b-8,a+w,b+2); x.quadraticCurveTo(a+w*.5,b+2,a,b); x.fill(); } }
function flutHuegel(x){ const g = x.createRadialGradient(MI.mx-40,MI.hy-50,20,MI.mx,MI.hy,250); g.addColorStop(0,'rgba(255,250,190,.34)'); g.addColorStop(.6,'rgba(255,250,190,.08)'); g.addColorStop(1,'rgba(40,70,10,0)'); x.fillStyle = g; x.fillRect(MI.mx-260,MI.hy-260,520,520); }
const flRing = (x,a,b,r,tt) => { x.strokeStyle = 'rgba(222,248,244,.85)'; x.lineWidth = 2.2; const q = (tt*1.1+a*.01)%1; x.beginPath(); x.ellipse(a,b+4,r*(.8+q*.5),r*(.42+q*.26),0,.3,2.84); x.stroke(); x.globalAlpha = 1-q; x.beginPath(); x.ellipse(a,b+4,r*(1.1+q*.6),r*(.56+q*.32),0,3.5,5.9); x.stroke(); x.globalAlpha = 1; };
const FLQ = {}; function flutQueen(x,s,u,D,tt){   // die Königin von der Seite, wie im Nest, mit echten Schritten
  const v = u.vq = 1, k = D.kq+D.qs+s; let c = FLQ[s]; if (!c) c = FLQ[s] = {cv:mkCv(620,430)[0], z:-9, x:u.x, g:0, f:s === miIch() ? 1 : -1}; const dx = u.x-c.x; if (Math.abs(dx) > .4) c.f = Math.sign(dx); c.g += Math.min(6,Math.abs(dx))/62; c.x = u.x; if (Math.abs(tt-c.z) > .035 || c.k !== k){ c.z = tt; c.k = k; const y = c.cv.getContext('2d'); y.clearRect(0,0,620,430); koenBild.frei(y,620,D.kq,D.qs || 1,D.qe,tt*1.4,Math.abs(dx) > .05 ? c.g : null); }
  const w = 124, h = w*430/620; miBogen(x,u.x+4,u.y+12,w*.36,w*.1,'rgba(20,10,0,.34)'); x.save(); x.translate(u.x,u.y+16); x.scale(c.f,1); x.drawImage(c.cv,-w*268/620,-h*388/430,w,h); x.restore(); x.fillStyle = '#1a0c06'; x.fillRect(u.x-26,u.y-60,52,7.4); x.fillStyle = s === miIch() ? '#ffb02e' : '#7fb0ee'; x.fillRect(u.x-24.4,u.y-58.4,48.8*Math.max(0,u.h),4.2); return v; }
// ---------- Computer als Gegner ----------
function pcFlut(me,s,z,t,A){   // A: {army, hp}. Schickt Larven, Königin und Kriegerinnen wie ein echtes Nest
  if (z.fr !== me.r){ z.fr = me.r; me.rs = []; me.mb = {n:0,x:0,y:0,t:0,h:0}; z.lar = 9+Math.min(9,cards.rang)+(Math.random()*4|0); z.ln = 0; z.kn = t+1; z.kq = FL.angriff+10+Math.random()*16; z.q = 0; z.mt = 0; me.rest = z.lar; } if (t < FL.angriff) return; const L = me.deck.filter(k => mitteCan(k) && !isZ(k)), arb = L.filter(k => gruppe(k) === 'arb' || gruppe(k) === 'sam'), kri = L.filter(duelCan), f = 1+.18*((me.lv[0] || 1)-1), raus = o => { me.rs = [...me.rs,{id:++z.ln, r:me.r, ...o}].slice(-40); };
  if (t > z.kn && t < FL.angriff+56){ z.kn = t+1.9; if (z.lar > 0){ z.lar--; raus({k:arb[z.ln%Math.max(1,arb.length)] || L[0],h:1,f,l:1+z.ln%3}); } if (A.army >= 1){ A.army--; raus({k:kri[z.ln%Math.max(1,kri.length)] || L[0],h:1,f,l:0}); } } me.rest = z.lar;
  if (!z.q && t > z.kq){ z.q = 1; raus({k:'',h:Math.max(.05,A.hp/100),f:1,l:9}); } if (t > z.mt){ z.mt = t+14; me.mb.t = Math.random() < .65 ? 1 : 0; } }
PRUEF_FRUEH.push(['Duell','Hochwasser: Wasser fließt nach unten und geht nicht verloren', () => { const N = FLW*FLH, F = {M:new Float32Array(N),O:new Uint8Array(N)}; const m = (NW>>1)*FL.K+(FL.K>>1); for (let j=0;j<20;j++) for (let i=m-2;i<m+2;i++) F.O[j*FLW+i] = 1; for (let j=16;j<20;j++) for (let i=m-12;i<m+12;i++) F.O[j*FLW+i] = 1; for (let k=0;k<150;k++) flutWasser(F,.2); let s = 0, u = 0; F.M.forEach((v,a) => { s += v; if (a >= 16*FLW) u += v; }); if (Math.abs(s-60) > 1 || u < 40) throw Error('Wasser '+s.toFixed(1)+' unten '+u.toFixed(1)); }]);

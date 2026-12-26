// ---------- Umzug der Königin: ein richtiger Zug durch die Gänge ----------
// Für die Regeln wohnt sie sofort in der neuen Kammer (Speichern, Wege, Feinde). Sichtbar läuft sie selbst dorthin:
// vorn zwei, die den Weg prüfen, dann die Königin, dahinter Trägerinnen mit der Brut und dem Futter aus der alten Kammer.
const ZUG = {v:.95, max:15, warte:5, n:12};   // Blöcke je Sekunde, längste Dauer, höchstens so lange sammeln, Größe des Zuges
function zugStart(c,alt){   // alt = Ecke der alten Kammer
  const R = c.rev, q = c.chambers[0], neu = queenTiles(c), Q = [nIdx(alt.gx,alt.gy),nIdx(alt.gx+1,alt.gy),nIdx(alt.gx,alt.gy+1),nIdx(alt.gx+1,alt.gy+1)], d = flow(c,'zugz',neu,q.gx+'.'+q.gy); let i = [Q[2],Q[3]].sort((a,b) => d[a]-d[b])[0];
  if (d[i] < 0 || !R.sawQ && R.solo === 1) return; const W = [i]; while (d[i] > 0 && W.length < 200){ let b = nb4(i).filter(j => d[j] >= 0 && d[j] < d[i]); const vor = W.length > 1 ? i-W[W.length-2] : 0; i = b.find(j => j-i === vor) ?? b[0]; W.push(i); }
  const P = [[alt.gx+1,alt.gy+1.48],...W.filter(j => !Q.includes(j) && !neu.includes(j)).map(j => [j%NW+.5,(j/NW|0)+.5]),[q.gx+1,q.gy+1.48]], S = [0]; for (let k=1;k<P.length;k++) S.push(S[k-1]+Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]));
  const L = S[S.length-1]; if (L < .5) return;
  const Z = R.zug = {alt:{...alt}, Q, W, P, S, L, s:0, t0:G.t, geht:0, fl:q.gx >= alt.gx ? 1 : -1, ph:0, v:Math.max(ZUG.v,L/ZUG.max), qf:R.qf, eier:R.brood.filter(b => b.home && !b.car).map(b => b.t), an:0};
  const frei = c.ants.filter(a => a.inn && !a.dead && !a.job && !a.load && !a.carry && !a.spl && !a.splZ && !a.gast && !isW(a.sp)), wert = a => (HAND(a) ? 0 : a.task === 'wache' || a.task === 'kampf' ? 2 : 1), F = frei.sort((a,b) => wert(a)-wert(b)).slice(0,ZUG.n), v = F.length > 4 ? F.splice(-2) : [];
  let e = Z.eier.length, f = R.qf >= 1 ? Math.min(5,Math.ceil(R.qf/10)) : 0; const br = Math.max(1,Math.ceil(e/Math.max(1,F.length-f)));   // jede trägt gleich viele Eier, der Rest nimmt Futter
  F.forEach((a,k) => { const n = Math.min(br,e); e -= n; a.zug = {o:1.5+k*.52, q:Q[k%4], e:n, f:n ? 0 : f-- > 0 ? 1 : 0}; }); v.forEach((a,k) => a.zug = {o:-1.9-k*.8, q:W[0], e:0, f:0}); Z.rest = e; Z.ende = F.length ? 1.5+(F.length-1)*.52 : 0; Z.F = [...v,...F];
}
function zugSchritt(a,k){   // eine Ameise im Zug: erst zur alten Kammer, dann im festen Abstand zur Königin
  const Z = a.c.rev.zug, u = a.zug; if (!Z || a.wut > G.t){ a.zug = null; return false; }
  const n = Z.W.length-1, s0 = (Z.s-u.o)*n/Z.L, s = Math.max(0,Math.min(n,s0));
  if (!u.da || !u.los && u.o > 0){ const z = s0 > -1.3 ? Z.W[0] : u.q, r = go(a, flow(a.c,'zug'+z,[z],z), Math.max(k*1.5,s0 > -1.3 ? .06 : 0)); if (r === null){ a.zug = null; return false; } if (r){ u.da = 1; if (s0 > -1.3) u.los = 1; } if (!u.los) return true; }   // in der alten Kammer verteilt warten, dann einreihen
  let i = Math.min(n,Math.floor(s)); const t = s-i;
  if (Z.geht && s >= n){ a.inn = {i:Z.W[n], j:Z.W[n], t:1}; if (Z.s >= Z.L) a.zug = null; return true; }
  a.inn = t > .001 ? {i:Z.W[i], j:Z.W[i+1], t} : {i:Z.W[i], j:Z.W[i], t:1}; return true;
}
function zugTakt(c,dt){
  const R = c.rev, Z = R.zug; if (!Z) return; if (Z.flut) return flutZug(c,dt); const eile = R.inv.length ? 2.6 : 1;
  if (eile > 1) for (const a of Z.F) if (a.zug && (a.task === 'kampf' || a.task === 'wache')) a.zug = null;   // Angriff: Kämpferinnen lassen den Zug stehen, die Königin eilt
  if (!Z.geht){ if (eile > 1 || G.t-Z.t0 > ZUG.warte || G.t-Z.t0 > .8 && Z.F.every(a => a.dead || !a.zug || a.zug.da)) Z.geht = G.t; else return; }
  const u = G.t-Z.geht, v = Z.v*eile*Math.min(1,.25+u*1.1)*(Z.s < Z.L ? Math.min(1,.35+(Z.L-Z.s)*.8) : 1); Z.s += v*dt; Z.ph += Z.s < Z.L ? v*dt : 0;
  if (Z.s >= Z.L && !Z.an){ Z.an = G.t; toast('Die Königin ist in der neuen Kammer angekommen.','good'); sfx('click',.2); }
  if (Z.s >= Z.L+Z.ende+.1){ for (const a of Z.F) a.zug = null; R.zug = null; R.mv++; }
}
const zugOrt = (Z,s) => { s = Math.max(0,Math.min(Z.L,s)); let k = 1; while (k < Z.P.length-1 && Z.S[k] < s) k++; const u = (s-Z.S[k-1])/Math.max(.001,Z.S[k]-Z.S[k-1]), a = Z.P[k-1], b = Z.P[k]; return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]; };
function zugKoen(c,L){   // Lage der laufenden Königin: Füße, Neigung, Blickrichtung, Größe (im engen Gang duckt sie sich)
  const Z = c.rev.zug; if (!Z || Z.s >= Z.L) return null; const N = c.nest, a = zugOrt(Z,Z.s-.45), b = zugOrt(Z,Z.s+.45), p = zugOrt(Z,Z.s), dx = b[0]-a[0], dy = b[1]-a[1];
  if (Math.abs(dx) > .25) Z.fl = Math.sign(dx); const w = Z.geht ? Math.atan2(dy,Math.abs(dx) < .02 ? .001 : Math.abs(dx))*Math.min(1,Z.s/.5,(Z.L-Z.s)/.5) : 0;
  const weit = s => { const [x,y] = zugOrt(Z,s), o = (i,j) => N.t[nIdx(i|0,j|0)] === 0; for (const ex of [-.75,0]) for (const ey of [-.75,0]){ let k = 1; for (const ax of [.25,1.0]) for (const ay of [.25,1.0]) if (!o(x+ex+ax-.25,y+ey+ay-.25)) k = 0; if (k) return 1; } return .8; };
  const zi = Math.min(weit(Z.s+.7),weit(Z.s),weit(Z.s-.5)); Z.gr = Z.gr === undefined ? 1 : Z.gr+(zi-Z.gr)*.07;
  return {x:L.ox+p[0]*L.ts, y:L.oy+p[1]*L.ts, w, fl:Z.fl, gr:Z.gr, ph:Z.ph};
}
function zugLast(a,x,y,an,ts,R){   // was eine Trägerin im Zug hält
  const u = a.zug; for (let i=0;i<Math.min(3,u.e);i++) sorte('egg',x+Math.cos(an+1.57)*(i-(Math.min(3,u.e)-1)/2)*ts*.13,y+Math.sin(an+1.57)*(i-(Math.min(3,u.e)-1)/2)*ts*.13,ts*.11);
  if (u.f) klumpen([[mixArt(R,a.no),x,y,a.no]],ts*.14);
}

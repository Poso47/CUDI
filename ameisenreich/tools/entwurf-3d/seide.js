// Seide: ein Baustein für alles, was spinnt (Weberameise, Spinnen, Mutierte, Kreuzungen, Splitter).
// Knoten mit Trägheit, Fäden, die nur ziehen und nie schieben, Haftpunkte, die mit Blatt, Wand oder Tier mitgehen, Risse bei Überdehnung.
const SEIDE = (() => {
  const {V,neu,gitter,rohr,fest,laden,glatt} = D3, TAU = Math.PI*2, kl = (x,a,b) => Math.min(b,Math.max(a,x));
  const FA = {hell:'#fffaf0', tuch:'#eee6d2', tief:'#cfc3a6'}, fst = i => { const q = Math.sin(i*127.1+11.7)*43758.5453; return q-Math.floor(q); };
  // ---- Physik: XPBD mit kleinen Schritten (1/720 s). Jeder Faden hat Nachgiebigkeit c (Dehnung je Kraft), Reißkraft max und innere Dämpfung
  const H = 1/720, start = () => ({P:[],Q:[],W:[],L:[],H:[],m:{},t:0,rest:0});
  const knoten = (S,p,masse = 1) => { S.P.push([...p]); S.Q.push([...p]); S.W.push(1/masse); return S.P.length-1; };
  const band = (S,a,b,l,o = {}) => { S.L.push({a,b,l:l ?? V.len(V.sub(S.P[a],S.P[b])),c:o.c ?? 1e-3,max:o.max || 1e9,z:o.z ?? .02,f:0,la:0,weg:0}); return S.L.length-1; };
  const halte = (S,i,f) => { S.H[i] = f; return i; };
  // o: g Schwerkraft, luft Widerstand quer zum Faden, wind(p,t), kraft(S,h,t) für Tiere, stoss(p,q,i), it Durchgänge
  const schritt = (S,dt,o = {}) => { const g = o.g ?? 260, luft = o.luft ?? 2.2, it = o.it || 2; S.rest += dt; const N = Math.floor(S.rest/H+1e-6); S.rest -= N*H; const P = S.P, Q = S.Q, W = S.W, HF = S.H, n = P.length, B = S.B && S.B.length === n*3 ? S.B : (S.B = new Float64Array(n*3)); let wi = null;
    for (let s=0;s<N;s++){ S.t += H; const t = S.t; if (o.wind && s%12 === 0) wi = P.map(p => o.wind(p,t)); B.fill(0);
      // Luft bremst quer zum Faden doppelt so stark wie längs
      if (luft) for (const L of S.L){ if (L.weg) continue; const a = L.a, b = L.b, p = P[a], q = P[b], e = V.norm(V.sub(q,p)), r = [0,0,0]; for (let k=0;k<3;k++) r[k] = (wi ? (wi[a][k]+wi[b][k])*.5 : 0)-((p[k]-Q[a][k])+(q[k]-Q[b][k]))*.5/H; const la = V.dot(r,e); for (let k=0;k<3;k++){ const f = luft*.5*(r[k]-la*e[k]*.5); B[a*3+k] += f; B[b*3+k] += f; } }
      for (let i=0;i<n;i++){ const p = P[i], q = Q[i]; if (HF[i]){ const z = HF[i](t); for (let k=0;k<3;k++){ q[k] = p[k]; p[k] = z[k]; } continue; } const lw = Math.min(8,W[i]); for (let k=0;k<3;k++){ const v = p[k]-q[k]; q[k] = p[k]; p[k] += v+((k === 1 ? -g : 0)+B[i*3+k]*lw)*H*H; } }
      if (o.kraft) o.kraft(S,H,t);
      for (const L of S.L) L.la = 0;
      for (let r=0;r<it;r++) for (let x=0,m=S.L.length;x<m;x++){ const L = S.L[(s+r)%2 ? m-1-x : x]; if (L.weg) continue; const a = P[L.a], b = P[L.b], dx = b[0]-a[0], dy = b[1]-a[1], dz = b[2]-a[2], d = Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-9, C = d-L.l; if (C <= 0 && L.la === 0) continue; const wa = HF[L.a] ? 0 : W[L.a], wb = HF[L.b] ? 0 : W[L.b], al = L.c/(H*H); if (wa+wb === 0){ L.la = -Math.max(0,C)/al; continue; } let dl = (-C-al*L.la)/(wa+wb+al); if (L.la+dl > 0) dl = -L.la; L.la += dl; const u = dl/d; a[0] -= dx*u*wa; a[1] -= dy*u*wa; a[2] -= dz*u*wa; b[0] += dx*u*wb; b[1] += dy*u*wb; b[2] += dz*u*wb; }
      if (S.bieg) for (const [i,k,m,l1,l2] of S.bieg){ if (S.L[l1].weg || S.L[l2].weg) continue; const a = P[i], b = P[k], e = V.sub(b,a), d = V.len(e)+1e-9; if (d >= m) continue; const wa = HF[i] ? 0 : W[i], wb = HF[k] ? 0 : W[k], u = (d-m)/d/(wa+wb+1e-9)*.06; for (let q=0;q<3;q++){ a[q] += e[q]*u*wa; b[q] -= e[q]*u*wb; } }
      // Zugkraft messen, überlastete Fäden reißen, innere Reibung schluckt Zittern entlang des Fadens
      for (const L of S.L){ if (L.weg) continue; const a = L.a, b = L.b; L.f += (-L.la/(H*H)-L.f)*.12; if (L.f > L.max){ L.weg = 1; S.gerissen = (S.gerissen || 0)+1; continue; } if (L.la === 0) continue; const e = V.norm(V.sub(P[b],P[a])); let r = 0; for (let k=0;k<3;k++) r += ((P[b][k]-Q[b][k])-(P[a][k]-Q[a][k]))*e[k]; const wa = HF[a] ? 0 : W[a], wb = HF[b] ? 0 : W[b], su = wa+wb; if (!su) continue; r *= L.z/su; for (let k=0;k<3;k++){ Q[a][k] -= e[k]*r*wa; Q[b][k] += e[k]*r*wb; } }
      if (o.stoss) for (let i=0;i<n;i++) if (!HF[i]) o.stoss(P[i],Q[i],i); } };
  // ---- Zeichnen
  const zug = (g,P,r,f,ecken = 4) => { if (P.length < 2) return; const n = P.length, Q = P.map((p,i) => [...p,typeof r === 'function' ? r(i/(n-1)) : r]); rohr(g,Q,f,Math.max(2,(n-1)*2),ecken,0); };
  const kette = (g,S,K,Li,r,f,ecken) => { let a = [S.P[K[0]]]; for (let i=1;i<K.length;i++){ if (Li && S.L[Li[i-1]].weg){ zug(g,a,r,f,ecken); a = []; } a.push(S.P[K[i]]); } zug(g,a,r,f,ecken); };
  const koerper = (S,k,g) => S.m[k] = laden(fest(g,0),S.m[k]);
  const TON = {licht:'#fff6e4',glanz:1.6,zwei:1};
  // Tropfen auf dem Faden (Klebfaden)
  const perle = (g,p,r) => gitter(g,(u,v) => { const a = u*Math.PI, b = v*TAU; return [p[0]-Math.cos(a)*r*1.3,p[1]+Math.sin(a)*Math.cos(b)*r,p[2]+Math.sin(a)*Math.sin(b)*r]; },4,6,'#f7fbff');

  // ==== Naht: gewebtes Tuch über einem Spalt. A(v), B(v): Blattkanten, v 0..1, dürfen sich bewegen. nach: Richtung zum Betrachter
  const naht = (A,B,o = {}) => { const S = start(), n = o.n || 30, m = 6, ha = o.haft || 4, nach = o.nach || [0,0,1], I = [], idx = (i,j) => i*(m+1)+j, fan = [], st = S.t;
    for (let i=0;i<=n;i++){ const v = i/n, a = A(v,0,0), b = B(v,0,0); for (let j=0;j<=m;j++) I.push(knoten(S,V.add(V.mix(a,b,j/m),nach,3+2.5*Math.sin(j/m*Math.PI)))); }
    for (let i=0;i<=n;i++) for (let j=0;j<=m;j++){ const l = (a,b,f) => band(S,a,b,V.len(V.sub(S.P[a],S.P[b]))*f,{c:1.1e-3,z:.05}); if (i < n) l(idx(i,j),idx(i+1,j),j%m ? .86 : .84); if (j < m) l(idx(i,j),idx(i,j+1),i%ha ? .56 : .84); if (i < n && j < m){ l(idx(i,j),idx(i+1,j+1),.84); l(idx(i+1,j),idx(i,j+1),.84); } }
    // Haftpunkte in ungleichen Abständen: dazwischen zieht sich der Rand von selbst zu Bögen zusammen
    for (const [R,j] of [[A,0],[B,m]]) for (let i=j ? 1 : 0,z=0;i<=n;i+=3+Math.floor(fst(i*11+j)*4),z++){ const v = kl(i/n+(fst(i*7+j)-.5)*.03,0,1), tief = 7+11*fst(i*3+j), h = knoten(S,R(v,tief,0)); halte(S,h,t => R(v,tief,t)); const q = idx(i,j); fan.push([q,h,band(S,q,h,V.len(V.sub(S.P[q],S.P[h]))*.55,{c:3e-4,z:.05}),i/n,j]); }
    // Fasern: jede läuft von Blatt zu Blatt durch das Tuch, eigene Schräge, eigene Tiefe im Blatt
    const fas = []; for (let i=0;i<n*(o.dicht || 5.5);i++){ const u = fst(i*5+1), d = (fst(i*9+2)-.5)*(i%7 ? .1 : .3), e = k => 3+Math.pow(fst(i*17+k),2.2)*15; fas.push({a:kl(u,0,1),b:kl(u+d,0,1),ta:e(3),tb:e(8),r:(.28+.5*Math.pow(fst(i*23),2))*(o.grob || 1),w:(fst(i*31)-.5)*.07,f:i%4 ? FA.hell : '#e3d9c2',v:kl(Math.max(u,u+d),0,1)}); }
    const lauf = []; for (let i=0;i<15;i++){ const a = fst(i*13+4)*.8, e = Math.min(1,a+.12+fst(i*4+1)*.35); lauf.push([a,e,.1+.8*fst(i*8),(fst(i*6)-.5)*.5]); }
    const M = (u,v) => { const x = u*n, y = v*m, i = Math.min(n-1,Math.floor(x)), j = Math.min(m-1,Math.floor(y)), f = x-i, g = y-j; return V.mix(V.mix(S.P[idx(i,j)],S.P[idx(i,j+1)],g),V.mix(S.P[idx(i+1,j)],S.P[idx(i+1,j+1)],g),f); };
    S.schritt = (dt,w = {}) => schritt(S,dt,{g:40,luft:5,...w});
    S.bild = (D,fertig = 1) => { const F = Math.max(.02,kl(fertig,0,1)), g = neu(), f = neu(), d = neu(), T = S.t, bor = v => F >= 1 && !o.offen ? 1 : F-.035+.03*Math.sin(v*17+1)+.016*Math.sin(v*41);
      gitter(g,(u,v) => { const U = kl(u*bor(v),0,1), p = M(U,v), w = 1.6*Math.sin(v*Math.PI)+.5*Math.sin(U*61+v*7)*Math.sin(v*Math.PI); return V.add(p,nach,w); },Math.max(3,Math.round(n*2*F)),m*2,(u,v) => { const q = Math.sin(v*14+u*F*13)+Math.sin(u*F*n*1.3-v*6); return q > 1.1 ? '#f7f0df' : q < -1.35 ? '#ded4bc' : FA.tuch; });
      for (const c of fas){ if (c.v > F+.035) continue; if (c.seit === undefined) c.seit = fertig >= 1 ? -9 : T; const jung = Math.exp(-(T-c.seit)*2.6), sch = jung*(7+3*Math.sin((T-c.seit)*21+c.a*50)), p = (v,q) => V.add(V.add(M(kl(v,0,1),q),nach,2.1+sch*.5*Math.sin(q*Math.PI)),[0,-1,0],sch*Math.sin(q*Math.PI)), A1 = A(c.a,c.ta,T), B1 = B(c.b,c.tb,T); zug(f,[V.add(A1,nach,4.2),p(c.a,.03),p(c.a+(c.b-c.a)*.4+c.w,.38),p(c.a+(c.b-c.a)*.65+c.w,.68),p(c.b,.97),V.add(B1,nach,4.2)],u => c.r*(.35+.65*Math.sin(Math.PI*kl(u,.04,.96))),c.f,3); }
      for (const [a,e,q,k] of lauf){ const E = Math.min(e,F-.03); if (E-a < .06) continue; zug(f,[0,.25,.5,.75,1].map(u => V.add(M(a+(E-a)*u,kl(q+k*(u-.5)+.05*Math.sin(u*9),.04,.96)),nach,2.5)),.42,FA.hell,3); }
      for (const [a,h,,v,j] of fan) if (v <= F-.02){ const p = S.P[a], e = S.P[h], q = S.P[a+(j ? -1 : 1)], x = V.norm([S.P[Math.min(S.P.length-1,a+m+1)][0]-S.P[Math.max(0,a-m-1)][0],0,0]); gitter(d,(u,w) => { const br = (1-u)*(1-u)*5.2*(.55+.9*fst(a))+.6, s = w*2-1, c = V.mix(V.mix(p,q,.35*(1-u)*(1-Math.abs(s))),e,u); return V.add(V.add(c,x,s*br),nach,1.5+.8*(1-s*s)*(1-u)); },7,4,(u,w) => Math.abs(w-.5) < .2 ? '#f7f0df' : FA.tuch); }
      D.push({m:koerper(S,'t',g),...TON,linie:1.2,matt:1,ton:o.ton},{m:koerper(S,'d',d),...TON,linie:1.2,matt:1,ton:o.ton},{m:koerper(S,'f',f),...TON,linie:.16,matt:1,ohneSch:1,ton:o.ton && [1,.99,.94,.75]}); };
    S.kante = v => M(kl(v,0,1),.5); S.flaeche = M; return S; };

  // ==== Strang: mehrere Fäden, links aufgefächert, rechts verklebt. Jeder Faden hat eigene Reißkraft; reißt einer, tragen die anderen mehr
  const strang = (A,B,o = {}) => { const S = start(), n = o.n || 12, z = o.zahl || 5, K = [], Li = [], a0 = A(0), b0 = B(0), L = V.len(V.sub(b0,a0)), m = o.masse || .3, c = o.c || 1e-4;
    for (let k=0;k<z;k++){ const q = [], l = [], w = k/z*TAU+fst(k)*.5, of = [(fst(k*3)-.5)*(o.faecher || 9)*.5,Math.sin(w)*(o.faecher || 9)*.6,Math.cos(w)*(o.faecher || 9)*.6]; for (let i=0;i<=n;i++) q.push(knoten(S,V.add(V.mix(a0,b0,i/n),of,1-i/n),m)); halte(S,q[0],t => V.add(A(t),of)); halte(S,q[n],t => B(t)); for (let i=0;i<n;i++) l.push(band(S,q[i],q[i+1],L/n*(o.lang || 1.04)*(1+.03*fst(k)),{c,max:o.reiss ? o.reiss*(.8+.45*fst(k*7+3))*(i === Math.floor(n*(.42+.36*fst(k*13+2))) ? 1 : 1.9) : 0})); K.push(q); Li.push(l); }
    S.bieg = []; K.forEach((q,k) => { for (let i=0;i<n-1;i++) S.bieg.push([q[i],q[i+2],L/n*1.86,Li[k][i],Li[k][i+1]]); for (let i=0;i<n-3;i++) S.bieg.push([q[i],q[i+4],L/n*3.1,Li[k][i+1],Li[k][i+2]]); });
    S.kleb = []; for (let k=1;k<z;k++) for (let i=Math.ceil(n*(o.ab ?? .45));i<n;i++) S.kleb.push(band(S,K[0][i],K[k][i],.7,{c:4e-4,max:o.reiss ? o.reiss*.22 : 0}));
    S.n = n; S.K = K; S.Li = Li; S.schritt = (dt,w = {}) => schritt(S,dt,w); S.punkt = (k,s) => { const q = K[k%z], i = Math.min(n-1,Math.max(0,Math.floor(s))); return V.mix(S.P[q[i]],S.P[q[i+1]],kl(s-i,0,1)); };
    S.bild = D => { const g = neu(); K.forEach((q,k) => kette(g,S,q,Li[k],(o.dick || 1)*(.55+.4*fst(k*9)),k%3 ? FA.hell : '#e2d8c0',5)); D.push({m:koerper(S,'k',g),...TON,linie:o.linie ?? .8,matt:1}); }; return S; };

  // ==== Radnetz: straffe Speichen, dehnbare Klebspirale, Masse und Kräfte echt
  const rad = (mitte,anker,o = {}) => { const S = start(), n = anker.length, rg = o.ringe || 9, m = .16, C = knoten(S,mitte,m*2), G = [], Lr = [], Ls = [];
    anker.forEach((a,k) => { const q = [C], l = []; for (let i=1;i<=rg+1;i++) q.push(knoten(S,V.mix(mitte,a(0),i === rg+1 ? 1 : .1+i*(.72/rg)),m)); halte(S,q[rg+1],a); for (let i=0;i<=rg;i++) l.push(band(S,q[i],q[i+1],V.len(V.sub(S.P[q[i]],S.P[q[i+1]]))*.94,{c:3.2e-4*(o.nach || 1),max:(o.speiche || 26000)*(.8+.4*fst(k*5))})); G.push(q); Lr.push(l); });
    for (let i=2;i<=rg;i++){ const q = [], l = []; for (let k=0;k<=n;k++) q.push(k === n && i < rg ? G[0][i+1] : G[k%n][i]); for (let k=0;k<n;k++) l.push(band(S,q[k],q[k+1],V.len(V.sub(S.P[q[k]],S.P[q[k+1]]))*1.02,{c:2.4e-3*(o.nach || 1),z:.06,max:(o.spirale || 6500)*(.7+.6*fst(k*3+i*17))})); Ls.push([q,l]); }
    S.G = G; S.C = C; S.schritt = (dt,w = {}) => schritt(S,dt,w);
    S.bild = D => { const g = neu(), h = neu(); G.forEach((q,k) => { kette(g,S,q,Lr[k],1.05,k%4 ? FA.hell : '#e6dcc6',4); }); for (let i=0;i<4;i++) zug(g,[0,1,2,3,4,5,6].map(k => V.mix(S.P[C],S.P[G[Math.floor((k/6*.99)*n)%n][1]],.45+i*.2)),.6,FA.hell,3);
      Ls.forEach(([q,l],r) => { for (let k=0;k<n;k++){ const li = S.L[l[k]], a = S.P[q[k]], b = S.P[q[k+1]], d = V.len(V.sub(b,a));
        // gerissen: beide Enden schnurren zusammen und hängen als Kringel
        if (li.weg){ li.ab = li.ab ?? S.t; const z = Math.min(1,(S.t-li.ab)*5), le = li.l*(.5-.24*z); for (const [p,s,x] of [[a,1,k],[b,-1,k+3]]){ const e = V.norm(V.sub(s > 0 ? b : a,p)); zug(g,[0,1,2,3,4].map(i => { const u = i/4, w = Math.sin(S.t*7+x)*.25*(1-z*.6); return [p[0]+e[0]*le*u*(1-z*.7)+w*u*6,p[1]+e[1]*le*u*(1-z*.7)-z*le*u,p[2]+Math.sin(u*7+x)*2.4*z]; }),u => .62+.5*u,FA.hell,3); } perle(h,[a[0],a[1]-li.l*.2*z-1,a[2]],1.7); continue; }
        const lo = Math.max(0,li.l-d), m = V.mix(a,b,.5); m[1] -= .8+Math.sqrt(lo*d)*.6*(li.f > 40 ? .2 : 1); const st = Math.min(1.5,d/li.l); zug(g,[a,m,b],.66/Math.sqrt(st),FA.hell,3); if ((k*5+r*3)%4 === 0){ perle(h,V.mix(a,m,.55),1.5/st); perle(h,V.mix(m,b,.6),1.15/st); } } });
      D.push({m:koerper(S,'g',g),...TON,linie:.75,matt:1},{m:koerper(S,'h',h),...TON,linie:.7,glanz:1.8}); }; return S; };

  // ==== Kokon: ein Band aus mehreren Fäden legt sich dort auf den Körper, wo er sich gerade zur Quelle dreht. rad = Halbachsen, Längsachse x
  const kokon = o => { const S = {m:{},F:[],n:0,deck:new Float32Array(24*20)}, R = o.rad, z = o.faeden || 6, ob = (a,h,r) => { const c = Math.sqrt(Math.max(0,1-h*h)); return [h*R[0]*r,Math.cos(a)*c*R[1]*r,Math.sin(a)*c*R[2]*r]; }; for (let k=0;k<z;k++) S.F.push([]);
    // a: Winkel am Körper (dreht sich mit), h: Lage auf der Längsachse, w: Fortschritt
    S.lege = (a,h,w) => { S.n++; S.a = a; for (let k=0;k<z;k++){ const q = kl(typeof h === 'function' ? h(k) : h+(k-(z-1)/2)*.055,-.95,.95), A = a+k*.05; S.F[k].push([A,q,1.0+w*.09+.012*fst(S.n+k*9)]); const i = Math.min(23,Math.floor((q+1)*12)), j = Math.floor((((A/TAU)%1)+1)%1*20); for (const [di,g] of [[0,1],[-1,.5],[1,.5]]) if (S.deck[(i+di)*20+j] !== undefined && i+di >= 0 && i+di < 24) S.deck[(i+di)*20+j] += g*.2; } };
    S.ab = () => S.F.map(f => { const p = f[f.length-1]; return p && ob(...p); });
    S.bild = (D,Mx,w = 0) => { const g = neu(), f = neu(); if (S.n < 2) return; const de = (u,v) => { const x = kl(u*24-.5,0,22.99), y = (((v*20-.5)%20)+20)%20, i = Math.floor(x), j = Math.floor(y), e = x-i, d = y-j, q = (a,b) => S.deck[a*20+b%20]; return kl(((q(i,j)*(1-e)+q(i+1,j)*e)*(1-d)+(q(i,j+1)*(1-e)+q(i+1,j+1)*e)*d-.5+Math.max(0,w-.5)*4)/1.4,0,1); };
      gitter(f,(u,v) => { const h = -1+2*u, b = v*TAU; return ob(b,h*.985,(.55+.47*de(u,v))*(1+.025*Math.sin(b*5+h*9)+.02*Math.sin(b*2-h*14))); },30,34,(u,v) => { const q = Math.sin(v*TAU*3+u*17)+Math.sin(u*40-v*TAU*2); return q > 1 ? '#f7f0df' : q < -1.2 ? '#ded4bc' : FA.tuch; }); D.push({m:koerper(S,'f',f),M:Mx,...TON,linie:1.4,matt:1});
      S.F.forEach((P,k) => { const Q = P.map(p => ob(...p)); for (let i=0;i<Q.length-1;i+=80){ const T = Q.slice(i,i+82); if (T.length > 1) rohr(g,T.map(p => [...p,.36+.3*fst(k*7)]),k%3 ? FA.hell : '#ddd2b8',T.length-1,3,0); } }); D.push({m:koerper(S,'g',g),M:Mx,...TON,linie:.32,matt:1}); }; return S; };
  return {H,start,knoten,band,halte,schritt,zug,naht,strang,rad,kokon,FA};
})();


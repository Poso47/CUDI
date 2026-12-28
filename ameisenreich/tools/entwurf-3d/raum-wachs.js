// Reviere wachsen: aus jedem Stufe-5-Raum werden fünf Räume in echter Blockgröße. Schlüssel z. B. 'steinmaske#3V'
// Die Höhle bleibt im Bildmaß 232 hoch, die Blöcke werden kleiner: k = wie viel größer der Raum in Wirklichkeit ist als der Bauplan mit 116er-Blöcken
(() => {
  const MASS = window.SCHRAEG ? .8 : 1; window.MASS3 = MASS; const {M} = D3, zz = BAU3D.zz, wei = BAU3D.wei, B0 = 116;
  // Blockplan je Größe und Stufe. l: fehlende Ecke links oder rechts oben, damit das Wahrzeichen Platz hat
  const PLAN = {mittel:[['1'],['110','111'],['1110','1111','1111'],['111111','111111','111111'],['1111110','1111110','1111111','1111111']],'groß':[['11'],['1110','1111'],['11110','11111','11111'],['111110','111110','111111','111111'],['11111110','11111111','11111111','11111111']],riesig:[['11','11'],['11110','11111'.slice(1),'11'].slice(0,2),['111111','111111','111111'],['1111111','1111111','1111111','1111111'],['1111111111','1111111111','1111111111','1111111111']]};
  PLAN.klein = PLAN.mittel; PLAN.riesig[1] = ['11111','11111'];
  // Jeder Raum anders gegraben: Stufe 5 mit eigenem Umriss, gleich viele Blöcke oder mehr. Unten links bleibt der Gang frei
  const V5 = {mittel:[['1111110','1111110','1111111','1111111'],['0111111','1111111','1111111','1111111'],['0111110','1111111','1111111','1111111'],['1111111','1111111','1111111','1111110'],['1111100','1111111','1111111','1111111']],'groß':[['11111110','11111111','11111111','11111111'],['01111111','11111111','11111111','11111111'],['11111111','11111111','11111111','11111110']],riesig:[['1111111111','1111111111','1111111111','1111111111'],['11111111110','11111111110','11111111111','11111111111'],['01111111111','11111111111','11111111111','11111111111'],['11111111110','11111111111','11111111111','11111111110']]}; V5.klein = V5.mittel;
  const UMRISS = (art,gr,st) => { if (!window.SCHRAEG || window.ALTERLOOK || st < 5) return null; const L = V5[gr]; const n = /O$/.test(art) ? Math.min(3,L.length)-(gr === 'groß' ? 1 : 0) : L.length; return L[[...art].reduce((q,c) => (q*33+c.charCodeAt(0))%997,7)%n]; };
  const misch = (a,b,q) => '#'+[1,3,5].map(i => Math.round(parseInt(a.slice(i,i+2),16)*(1-q)+parseInt(b.slice(i,i+2),16)*q).toString(16).padStart(2,'0')).join('');
  // Räume, in denen niemand klettert: Bodentiere, schwere Käfer, Wasser
  const NUR_BODEN = /^(mond|bernstein|regenbogen|kathedrale|frass|buche|quelle|wipfel|krater|welle|windhose|duene|grotte|lavendel|baobab|geweihbaum|stein|achat|feuer)$/;
  const JE = {klein:4,mittel:2,'groß':1,riesig:.5};
  // art: Raum ohne V, gr: Größe des Tiers, x0: Mitte des Wahrzeichens
  // Eigenes Wachstum je Raum, o:
  //  ab:   [[Muster, Stufe], …]            Teil gibt es erst ab dieser Stufe
  //  zahl: [[Muster, [n1…n5]], …]          so viele Stück je Stufe
  //  gr:   [[Muster, [g1…g5], x, y], …]    Größe je Stufe, gewachsen aus dem Punkt x,y (sonst Fuß des Wahrzeichens)
  //  neu:  [[Muster, Stufe, dx, dy, dz, g], …]  dazu ein Ableger daneben
  //  fest: (st,P,r) => false | Größe       dasselbe für feste Dinge im Raum
  //  klemm: Muster    Wasser endet an der Erde
  //  hoch: Muster     nur dort, wo der Raum bis oben offen ist   ·  rand: Zahl   Abstand großer Dinge zur Erde
  //  tier: Stufe      einzelne Tiere am Wahrzeichen erst ab hier  ·  riese: [q1…q5]  ein Riesentier als Wahrzeichen
  const wuchs = (o,x0,art) => ({x0,hinF:(P,r) => { for (const q of (window.HIN3 && HIN3[art]) || []) if (q.f && q.f(...P,r)) return HINM(q); return null; },tier:o.tier || 1,riese:o.riese,klemm:o.klemm,allein:o.allein,fest:(st,P,r) => o.rand && r > 25 && !o.drin(P[0],P[1],o.rand) ? false : o.fest ? o.fest(st,P,r) ?? 1 : 1,teil:(h,m,Mx) => { const k = m._k || '', st = h.st; for (const q of (window.HIN3 && HIN3[art]) || []) if (q.k && q.k.test(k)){ if (q.weg) return null; Mx = M.kette(HINM(q),Mx); break; } if (window.WLOG && m._c){ const P = M.pkt(Mx,m._c); WLOG.push([k,...P,m._r*Math.hypot(Mx[0],Mx[1],Mx[2])]); }
    if (m._c && (o.rand || o.hoch && o.hoch.test(k))){ const P = M.pkt(Mx,m._c); if (o.rand && m._r > 9 && h.innen(P[0],P[1]) < o.rand || o.hoch && o.hoch.test(k) && (h.innen(P[0]-16,96) < 0 || h.innen(P[0]+16,96) < 0)) return null; }
    if (m._c && m._r < 60 && M.pkt(Mx,m._c)[0] < h.w.xl-2) return null;
    for (const [r,a] of o.ab || []) if (r.test(k) && st < a) return null;
    for (const [r,a] of o.zahl || []) if (r.test(k)){ const n = h.zae[r] = (h.zae[r] || 0)+1; if (n > a[st-1]) return null; }
    const um = (x,y,z,g,dx = 0,dy = 0,dz = 0) => M.kette(M.ort(x+dx,y+dy,z+dz),M.gr(g),M.ort(-x,-y,-z),Mx), y0 = h.bodY(x0,-90), L = []; let A = Mx; for (const [r,a,x = x0,y = y0] of o.gr || []) if (r.test(k) && a[st-1] !== 1){ A = um(x,y,-90,a[st-1]); break; } L.push(A); for (const [r,a,dx,dy,dz,g] of o.neu || []) if (r.test(k) && st >= a) L.push(um(x0,y0,-90,g,dx,dy,dz)); return L; }});
  window.WACHS = (art,gr,x0,dichte = 1,o = {}) => { if (typeof dichte === 'object'){ o = dichte; dichte = 1; } const basis = RAUM_ART[art+'V']; for (let st=1;st<=5;st++){ const R0 = UMRISS(art,gr,st) || PLAN[gr][st-1], ho = R0.length, br = Math.max(...R0.map(r => r.length)), B = 232/ho, k = B0/B, w = br*B, xl = Math.max(w > 464 ? 20-w/2 : -212,Math.min(w > 464 ? 20-w/2 : 252-w,x0-w*(st < 2 ? .5 : .46))), voll = (i,j) => (R0[j] || '')[i] === '1', n = R0.join('').replace(/0/g,'').length, xr = xl+w, y1 = 120;
      const A = [], L = []; for (let j=-1;j<=ho;j++) for (let i=-1;i<=br;i++) (voll(i,j) ? A : L).push([xl+(i+.5)*B,y1-(j+.5)*B]);
      const ab = (x,y,[a,b]) => Math.hypot(Math.max(0,Math.abs(x-a)-B/2),Math.max(0,Math.abs(y-b)-B/2)), fuge = v => ((v%B)+B)%B;
      const form = (x,y) => { let a = 1e9; for (const q of A) a = Math.min(a,ab(x,y,q)); let d = a; if (a === 0){ d = 1e9; for (const q of L) d = Math.min(d,ab(x,y,q)); d = -d; } const f = B/2-Math.max(Math.abs(fuge(x-xl)-B/2),Math.abs(fuge(y1-y)-B/2)); return d-2/k+7/k*Math.exp(-f*f*k*k/60)*Math.exp(-d*d*k*k/260); };
      // Umriss: Punkte an jeder freien Blockkante, mit Richtung nach außen
      const kante = innen => { const U = [], s = 15/k; for (let j=0;j<ho;j++) for (let i=0;i<br;i++) if (voll(i,j)) for (const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]) if (!voll(i+dx,j-dy)) for (let q=s/2;q<B;q+=s){ const cx = xl+(i+.5)*B+dx*B/2+(dy ? q-B/2 : 0), cy = y1-(j+.5)*B+dy*B/2+(dx ? q-B/2 : 0); if (dx < 0 && i === 0 && cy < -112+64/k) continue; let a = -24/k, b = 24/k; for (let z=0;z<9;z++){ const m = (a+b)/2; innen(cx+dx*m,cy+dy*m) > 0 ? a = m : b = m; } U.push([cx+dx*a,cy+dy*a,Math.atan2(dy,dx)]); } return U; };
      // Volk: volle Belegung ausgerechnet, sichtbar höchstens 26, jedes mit eigenem Platz. Größe der Tiere bleibt in Wirklichkeit gleich, je Stufe etwas kräftiger
      const belegt = Math.max(1,Math.floor(n*JE[gr])), zahl = Math.min(belegt,Math.ceil([2,6,11,17,24][st-1]*dichte*(gr === 'klein' ? 1.3 : 1))), Q = {klein:.3,mittel:.34,'groß':.44,riesig:.6}[gr]*(.86+.035*st);
      // Aufstellung je Raum eigen: Halbkreis, Trupps, lose verstreut, Zug, Paare oder Wache. Wer klettern kann, sitzt auch an Wand und Decke
      const volk = (h,L,nur) => { if (o.platz && !nur) return o.platz(h,{zahl,q:MASS*(window.SCHRAEG ? {riesig:.8,'groß':.92}[gr] || 1 : 1)*Q/k,st,xl,xr,w,k}); const O = L.filter(o => !o.weg), sd = [...art].reduce((a,c) => (a*31+c.charCodeAt(0))%9973,7), Z = (i,n) => zz(i+sd%83,n+sd%7), typ = o.auf ?? (gr === 'riesig' ? [2,5,3,0][sd%4] : sd%6), klett = NUR_BODEN.test(art) || zahl < 5 ? 0 : Math.round(zahl*(o.klett ?? (window.SCHRAEG ? .16 : .3))), rest = nur || zahl-klett, W = zahl < 3 ? 0 : Math.round(rest*[.16,.2,.28,.42,.18,.24][typ]), S = rest-W, q0 = MASS*(window.SCHRAEG ? {riesig:.8,'groß':.92}[gr] || 1 : 1)*Q/k, frei = window.SCHRAEG ? FREI(h) : 0, D = {klein:215,mittel:225,'groß':235,riesig:300}[gr]*q0, A2 = [], xa = xl+26/k+40*q0, xe = xr-26/k-40*q0, za = -9/k-26*q0, ze = window.SCHRAEG ? -158 : -88, mx = x => Math.min(xe,Math.max(xa,x)), mz = z => Math.min(za,Math.max(ze,z)), P = [];
        for (let i=0;i<S;i++){ const u = (i+.5)/S, r2 = [(i*.7549+Z(1,2))%1,(i*.5698+Z(2,3))%1]; let x, z, dx = 1, dz = 0;
          if (S === 1){ x = x0+(Z(1,1)-.5)*.3*w; z = -34; dx = Z(1,4) > .5 ? 1 : -1; }
          else if (typ === 0){ const a = Math.PI*(.04+.92*u), R = i%3 === 2 ? .3 : .46; x = x0+Math.cos(a)*w*R; z = -78+Math.sin(a)*(i%3 === 2 ? 38 : 72); dx = x0-x; dz = (-80-z)*.45; }
          else if (typ === 1){ const T = S < 7 ? 2 : S < 12 ? 3 : 4, g = i%T, n = Math.ceil(S/T), a = (Math.floor(i/T)+.3*g)/n*6.283, cx = xl+w*[.15,.86,.5,.66][g], cz = [-30,-52,-64,-20][g]; x = cx+Math.cos(a)*D*.62; z = cz+Math.sin(a)*D*.34; dx = cx-x; dz = (cz-z)*.6; }
          else if (typ === 2){ x = xa+(xe-xa)*r2[0]; z = za+(ze-za)*r2[1]; dx = Z(i,5) > .5 ? 1 : -1; dz = (Z(i,6)-.35)*1.3; }
          else if (typ === 3){ x = xe-(xe-xa)*((u*1.7)%1); z = u < .59 ? -24-26*Math.sin(u*9) : -66-14*Math.sin(u*11); dx = u < .59 ? 1 : -1; dz = .3*Math.cos(u*9); }
          else if (typ === 4){ const p = i >> 1, n = Math.ceil(S/2), v = i%2 ? 1 : -1; x = xa+(xe-xa)*(((p+.5)/n*1.62+Z(p,3)*.12)%1)+v*D*.6; z = za+(ze-za)*((p*.5698+Z(3,3))%1); dx = -v; dz = v*(Z(p,6)-.4)*.5; }
          else { const v = i%2 ? 1 : -1, n = i >> 1; x = x0-.12*w+v*(n+.4)*D*.62; z = -14-n*13-6*Z(i,2); dx = v; dz = .55; }
          if (window.SCHRAEG) z = za+(z-za)*1.95; P.push([mx(x),mz(z),dx,dz]); }
        if (frei){ const C = []; P.length = 0; for (let i=0;i<S;i++){ let b = null, bs = -1; for (let j=0;j<70;j++){ const x = mix2(xl+20+45*q0,xr-18-45*q0,(Z(i*71+j,11)*.7+.3*((i+.5)/S*3.7%1))%1), z = -13-26*q0-148*Math.pow(Z(i*71+j,12),1.15); if (!frei(x,z,q0*(o.rand || 1))) continue; let d = 1e9; for (const c of C) d = Math.min(d,Math.hypot(c[0]-x,(c[1]-z)*1.7)); d = Math.min(d,D*2.6)*(.85+.3*Z(j,13)); if (d > bs){ bs = d; b = [x,z]; } } if (!b || C.length && bs < D*(o.luft || .84)) continue; C.push(b); const zum = Z(i,5) < .4, n = C[Math.floor(Z(i,14)*Math.max(1,C.length-1))]; P.push([...b,zum ? x0-b[0] : n && n !== b && Z(i,5) < .7 ? n[0]-b[0] : Z(i,15)-.5,zum ? (-90-b[1])*.8 : n && n !== b && Z(i,5) < .7 ? (n[1]-b[1])*.8 : (Z(i,16)-.45)*.9]); } }
        // auseinanderrücken, bis keiner auf dem anderen steht
        for (let n=0;n<(frei ? 0 : 90);n++) for (let a=0;a<P.length;a++) for (let b=a+1;b<P.length;b++){ let ex = P[b][0]-P[a][0], ez = (P[b][1]-P[a][1])*2.3; const d = Math.hypot(ex,ez) || .01, f = D-d; if (f <= 0) continue; if (d < .1) ex = 1; P[a][0] = mx(P[a][0]-ex/d*f*.5); P[b][0] = mx(P[b][0]+ex/d*f*.5); P[a][1] = mz(P[a][1]-ez/d*f*.13); P[b][1] = mz(P[b][1]+ez/d*f*.13); }
        P.forEach(([x,z,dx,dz],i) => { const vorn = z > (frei ? -60 : -34), tun = zahl > 3 && !vorn ? [0,'grab',0,'biss',0,0,'grab'][Math.floor(Z(i,8)*7)] : 0; A2.push({...(O[i%O.length].mehr ? {mehr:O[i%O.length].mehr} : {}),x,z,q:q0*(.9+.2*Z(i,7))*(frei ? 1 : 1+.0016*(z+40)),ry:Math.atan2(-(dz+.16)*(Math.abs(dx) > 1.5 ? 1 : 1),dx === 0 ? .01 : dx)+(Z(i,9)-.5)*.35,...(tun ? {akt:tun,takt:.3+.15*Z(i,5),pause:.45} : {}),ko:st > 2 && vorn && i < 9 ? .07*i : false}); });
        // Läuferinnen: jede Spur anders tief und schräg, nicht drei gerade Reihen
        for (let i=0;i<W;i++){ if (frei){ let weg = null; for (let j=0;j<110 && !weg;j++){ const a = Z(i*41+j,3), b = Z(i*41+j,4), z1 = -14-150*a, z2 = -14-150*b, q1 = Z(i*41+j,17)*.35, q2 = .6+.4*Z(i*41+j,18), W2 = Array.from({length:7},(_,k2) => { const u = k2/6, x = mix2(xl+30,xr-26,mix2(q1,q2,u)), z = z1+(z2-z1)*u+9*Math.sin(k2*1.4+i*2); return [x,h.bodY(x,z),z]; }); if (W2.every((p,k2) => p[2] < -12 && P.every(c => Math.hypot(c[0]-p[0],(c[1]-p[2])*1.7) > D*.62) && frei(p[0],p[2],q0*.8) && (!k2 || frei((p[0]+W2[k2-1][0])/2,(p[2]+W2[k2-1][2])/2,q0*.8)))) weg = W2; } if (weg) A2.push({weg,q:q0*.92,tempo:.055/Math.sqrt(br/4)*(.85+.3*Z(i,2)),o:(i+.6*Z(i,6))/W,zur:i%2,ko:false}); continue; } const z1 = mz(-16-66*Z(i,3)), z2 = typ === 3 ? z1 : mz(-16-66*Z(i,4)), weg = Array.from({length:7},(_,j) => { const x = xl-24+(w+14)*j/6, z = z1+(z2-z1)*j/6+(typ === 2 ? 11 : 5)*Math.sin(j*1.4+i*2); return [x,h.bodY(x,z),z]; }); A2.push({weg,q:q0*(.82+.12*Z(i,6)),tempo:.055/Math.sqrt(br/4)*(.85+.3*Z(i,2)),o:(i+.6*Z(i,6))/W,zur:i%2,ko:false}); }
        // Kletternde: an der Rückwand in alle Richtungen, einzelne kopfüber an der Decke, ein Teil läuft dort Strecken ab
        for (let i=0,n=0;i<90 && n<(nur ? 0 : klett);i++){ const x = xl+w*(.08+.84*((i*.618+Z(4,4))%1)), y = -30+(frei ? 88 : 128)*((i*.7549+Z(5,5))%1), m = 34/k+60*q0; if (h.innen(x,y) < m || Math.abs(x-x0) < w*.13 && y < 60 || A2.some(b => b.P && Math.hypot(b.P[0]-x,b.P[1]-y) < D*1.05)) continue; n++; const wand = (X,Y) => [X,Y,-h.tief(X,Y)+11/Math.sqrt(k)], a = Z(i,6)*6.283;
          if (n%3 === 0){ const l = .13*w, E = [0,.33,.66,1].map(v => { const X = x+Math.cos(a)*l*(v-.5)*2+Math.sin(v*5+i)*6, Y = y+Math.sin(a)*l*(v-.5)*1.4; return h.innen(X,Y) > m*.7 ? wand(X,Y) : null; }).filter(Boolean); if (E.length > 2){ A2.push({weg:E,q:q0*.9,tempo:.07,o:Z(i,3),zur:i%2,ko:false,n:() => [0,.1,1],P:E[1]}); continue; } }
          if (!frei && n%4 === 1 && h.innen(x,100) > 0){ let Y = 60; while (h.innen(x,Y) > 9/k && Y < 119) Y += 1; const v = Z(i,7) > .5 ? 1 : -1; A2.push({P:[x,Y,-44],f:[v,0,.25],n:[0,-1,.15],q:q0*.92,ko:false}); continue; }
          A2.push({P:wand(x,y),f:[Math.cos(a),Math.sin(a),0],n:[0,.1,1],q:q0*(.88+.16*Z(i,8)),ko:false}); }
        return A2; };
      RAUM_ART[art+'#'+st+'V'] = {...basis,...(o.boden || o.wand ? {stoff:(x,y,T,h) => { const q = basis.stoff(x,y,T,h), u = T > 0 && y-h.boden(x) < 62 ? o.boden : T > 0 ? o.wand : 0; return u ? [q[0],misch(q[1],u[0],u[1])] : q; }} : {}),...(o.volk ? {leben:h => { basis.leben(h); BAU3D.volk(h,o.volk,[{x:0,z:0}]); }} : {}),form,w:{k,xl,xr,n,zoom:Math.max(1,w/464),belegt,kante,volk,streu:(h,n) => volk(h,[{}],Math.max(1,n)),...wuchs({...o,drin:(x,y,m) => form(x,y) < -m},x0,art)}}; } };
  // Wahrzeichen von der Wand lösen: um den Punkt von drehen, größer oder kleiner, nach zu setzen
  const HINM = q => q._m || (q._m = M.kette(M.ort(...q.zu),M.ry(q.ry || 0),M.rx(q.rx || 0),M.rz(q.rz || 0),M.gr(q.g || 1),M.ort(-q.von[0],-q.von[1],-q.von[2])));
  // Freie Stellen am Boden: alles, was im Raum steht, sperrt seine Felder
  const mix2 = (a,b,u) => a+(b-a)*u;
  const FREI = h => { if (h.speicher.frei3) return h.speicher.frei3; const G = new Set(), F = 6, mark = p => { const f = h.bodY(p[0],p[2]); if (p[1] > f+7 && p[1] < f+52) G.add(Math.floor(p[0]/F)+'|'+Math.floor(p[2]/F)); }; (h.fest3 || []).forEach(mark); for (const e of h.D) if (e.m && e.m._v && e.M && !e.wolke3) for (const v of e.m._v) mark(M.pkt(e.M,v));
    return h.speicher.frei3 = (x,z,q) => { const a = Math.max(1,Math.ceil(95*q/F)), b = Math.max(1,Math.ceil(70*q/F)), i = Math.floor(x/F), j = Math.floor(z/F); for (let k=-a;k<=a;k++) for (let l=-b;l<=b;l++) if (G.has((i+k)+'|'+(j+l))) return false; return h.innen(x,h.bodY(x,z)+40*q+8) > 12 && -z < h.tief(x,h.bodY(x,z)+110*q)-60*q; }; };
  window.RAUMFREI = h => FREI(h);
  // Kein Tier steckt in der Erde: nach dem Zeichnen messen und das ganze Tier so weit in den Raum schieben, wie es herausragt
  const DRIN = (h,n) => { const E = h.D.slice(n).filter(e => e.m && e.m._v); if (!E.length) return; const P = []; for (const e of E) for (let i=0;i<e.m._v.length;i+=9) P.push(M.pkt(e.M,e.m._v[i])); { const W = h.speicher && h.speicher.pegel; if (W && P.length){ let d = 0, m = 1e9, q = P[0]; for (const p of P) if (p[1] < m){ m = p[1]; q = p; } d = W(q[0],q[2])-5-m; if (d > 0){ const H = M.ort(0,d,0); for (const e of E) e.M = M.kette(H,e.M); for (const p of P) p[1] += d; } } } let dx = 0, dy = 0, dz = 0, rest = 0;
    for (let r=0;r<5;r++){ let a = 0, A = null, b = 0; for (const p of P){ const x = p[0]+dx, y = p[1]+dy, z = p[2]+dz, yb = Math.max(y,h.boden(x)+34), i = h.innen(x,yb); if (3-i > a){ a = 3-i; A = [x,yb]; } const t = i > 3 ? -z-h.tief(x,Math.max(y,h.bodY(x,z))+9) : 0; if (t > b) b = t; } rest = Math.max(a,b); if (rest < 1) break; if (a > .5){ let gx = h.innen(A[0]+5,A[1])-h.innen(A[0]-5,A[1]), gy = h.innen(A[0],A[1]+5)-h.innen(A[0],A[1]-5); const l = Math.hypot(gx,gy) || 1; dx += gx/l*a; dy += Math.min(0,gy/l*a); } if (b > .5){ dz += b; } }
    if (dx || dy || dz) for (const e of E){ e.M = e.M.slice(); e.M[12] += dx; e.M[13] += dy; e.M[14] += dz; } if (window.WAND && rest > 6) WAND.push(['tier',Math.round(rest)]); };
  // Einzelne Tiere außerhalb des Volks (am Wahrzeichen, im Flug): gleiche Stufe und gleiche echte Größe wie alle anderen
  for (const a of Object.keys(TIER3D)) if (typeof TIER3D[a] === 'function' && a !== 'krist'){ const f0 = TIER3D[a], f = (h,...r) => { if (!window.SCHRAEG || !h || !h.w && !/^thron/.test(h.art || '')) return f0(h,...r); const n = h.D.length; f0(h,...r); DRIN(h,n); }; TIER3D[a] = (h,x,z,o = {}) => { if (!h || !h.w || o.volk) return f(h,x,z,o); if (h.w.allein || h.st < h.w.tier) return; if (h.w.riese) return f(h,x,z,{...o,st:h.st,q:o.q*h.w.riese[h.st-1]}); const q = MASS*o.q/h.w.k, X = o.mat ? o.mat[12] : x, Y = o.mat ? o.mat[13] : o.y === undefined ? h.bodY(x,z)+20 : o.y+92*o.q; if (h.innen(X,Y) < 8 || X < h.w.xl) return; return f(h,x,z,{...o,q,st:o.st === 5 || o.st === undefined ? h.st : o.st,...(o.y !== undefined && !o.mat && o.akt === 'flug' ? {y:o.y+92*(o.q-q)} : {})}); }; }
  WACHS('steinmaske','mittel',40); WACHS('zangenring','mittel',-36); WACHS('geweihbaum','groß',-6,.62,{boden:['#e6cda0',.55]}); WACHS('baobab','riesig',18,.7);
  const JUNG = [.62,.82,1,1,1], KEIM = [.7,.86,1,1,1], gross = (g,F,o = {}) => (st,P,r) => F(P,r) ? (o.st && st >= o.st ? {neu:o.neu,g:g[st-1]} : g[st-1]) : 1;
  // Ameisen
  WACHS('wald','mittel',18,.5,{volk:'rufa',tier:3});
  WACHS('ross','groß',0,{rand:1.12,luft:1.15,klett:.1,fest:(st,[x,y],r) => r > 40 && (st < 2 && x > 20 || st < 3 && x > 120) || st === 3 && x > 85 && y > 20 && r > 12 ? false : 1});
  WACHS('weber','mittel',0,{ab:[[/^wb-/,4],[/^wb/,3]],fest:(st,[x,y],r) => st < 2 && r < 60 && y > 40 ? false : 1});
  WACHS('treib','mittel',-34,{gr:[[/^~trkr/,KEIM]],ab:[[/^~trvh/,3]],neu:[[/^~trkr/,5,172,0,10,.5]],fest:gross(KEIM,(P,r) => r > 140,{st:5,neu:[.5,172,0,10]})});
  WACHS('feuer','klein',-30,{klemm:/^fw/,gr:[[/^(hu|ho)$/,JUNG]],neu:[[/^(hu|ho)$/,5,128,2,16,.52],[/^(hu|ho)$/,4,-112,2,20,.34]]});
  WACHS('dorn','mittel',-34,{gr:[[/^d/,JUNG]],zahl:[[/^d/,[13,20,26,26,26]]],neu:[[/^d/,5,134,0,4,.42]],fest:gross(JUNG,(P,r) => r > 80 && P[0] < 0,{st:5,neu:[.42,134,0,4]})});
  WACHS('tresor','groß',44,{gr:[[/^(tu|ri)/,KEIM]],fest:gross(KEIM,(P,r) => r > 80 && P[0] > 60)});
  WACHS('falle','groß',-20,{boden:['#cfc8b2',.62],wand:['#7f8a80',.6],gr:[[/^ro$/,[.6,.78,.92,1.08,1.24],-20,118],[/^ru$/,[.6,.78,.92,1.1,1.26],-20,-112]]});
  WACHS('dom','mittel',0,.6,{luft:1.7});
  WACHS('stein','riesig',-46,{neu:[[/^(ko|ki|li|au|fu)/,5,218,8,10,.62],[/^(ko|ki|li|au|fu)/,4,172,6,10,.5]]});
  WACHS('herz','riesig',44,{neu:[[/^(pt|pb|pm)/,5,-190,72,10,.5],[/^(pt|pb|pm)/,4,-150,52,10,.42],[/^(pt|pb|pm)/,5,185,30,10,.38]]});
  // Wespen
  WACHS('papier','mittel',-30,{gr:[[/^(hi|et|pf|ha|hb)/,[1,1,1,1,1]]],ab:[[/^et[34]/,3],[/^pf[34]/,3]],tier:2,neu:[[/^(hi|et|pf|ha|hb)/,5,166,108,0,.42]]});
  WACHS('schirm','mittel',-36,{tier:3,zahl:[[/^z/,[14,28,52,52,52]]],neu:[[/^(z|stiel)/,5,160,92,-4,.42]]});
  WACHS('eiche','mittel',-34,{tier:2,ab:[[/^(e|sa)3/,3],[/^(e|sa)2/,2]],neu:[[/^(e|sa)/,5,176,40,-6,.4]]});
  WACHS('fluegel','groß',-24,{tier:3,ab:[[/^wu/,5],[/^~rh/,6],[/^f/,2]]});
  WACHS('schlucht','groß',-20,{hoch:/^b/,tier:3,ab:[[/^spi/,2]]});
  // Termiten
  WACHS('stumpf','klein',-40,{tier:3,gr:[[/^lp/,JUNG]],ab:[[/^lp/,3]],fest:gross(JUNG,(P,r) => r > 140,{st:5,neu:[.5,168,0,14]})});
  WACHS('nase','klein',-52,{gr:[[/^(ne|na|bl)/,KEIM]],neu:[[/^(ne|na|bl)/,5,176,0,8,.36]]});
  WACHS('turm','klein',0,{boden:['#8a6a44',.45],gr:[[/^t/,[.55,.72,.88,1,1.08]]],ab:[[/^st/,2],[/^ra/,3]]});
  WACHS('pilz','mittel',-30,{gr:[[/^p/,JUNG]],zahl:[[/^p/,[4,7,10,10,10]]],neu:[[/^p/,5,166,0,8,.52]],fest:gross(JUNG,(P,r) => r > 120,{st:5,neu:[.52,166,0,8]})});
  WACHS('druse','klein',0,{boden:['#d8e4ec',.6],ab:[[/^s/,2]]});
  // Schaben
  WACHS('tafel','mittel',0,{boden:['#e8dcc0',.55],neu:[[/^t5$/,5,-40,-140,10,1.7],[/^t5$/,4,-150,-74,10,1.25]]}); WACHS('laubzelt','mittel',0,{boden:['#3e2618',.6],neu:[[/^z4/,5,-96,62,14,.7],[/^z4/,5,146,64,20,.66]]}); WACHS('orgel','mittel',0,{gr:[[/^(s|b)/,[.84,.94,1,1,1]]]});
  WACHS('bluete','mittel',0,{boden:['#4a3328',.68],gr:[[/^(d|c|kn)/,JUNG,0,112]],neu:[[/^(d|c|kn)/,5,128,96,0,.5],[/^(d|c|kn)/,4,-132,120,0,.38]]});
  WACHS('wipfel','groß',0,{riese:window.SCHRAEG ? [.34,.46,.58,.66,.7] : [.42,.6,.8,.92,1]});
  // Ohrwürmer
  WACHS('wiege','mittel',-22,{zahl:[[/^f/,[14,22,30,30,30]]]}); WACHS('rosen','mittel',0);
  WACHS('gipfel','mittel',34,{rand:1.35,luft:1.1,fest:gross(JUNG,(P,r) => r > 180,{st:5,neu:[.5,-164,0,0]})});
  WACHS('welle','mittel',26,{boden:['#7d5630',.6],gr:[[/^~w/,JUNG]],neu:[[/^~w/,5,-96,8,-52,.62]]});
  WACHS('krater','groß',8,{gr:[[/^(wr|so|za|la|tr)/,[.52,.76,1,1,1],8,26]],zahl:[[/^so/,[4,6,8,8,8]]]});
  // Heuschrecken
  WACHS('konzert','mittel',34,{boden:['#5a3d26',.62],zahl:[[/^~s/,[4,7,10,10,10]]]});
  WACHS('nessel','mittel',-36,{boden:['#4a3524',.66],zahl:[[/^n/,[7,11,15,15,15]]]});
  WACHS('faecher','mittel',0,{boden:['#c9a672',.58],gr:[[/^(p|na)/,KEIM]],neu:[[/^(p|na)/,5,20,74,-46,.55]]});
  WACHS('windhose','mittel',40);
  WACHS('leucht','groß',-48,{gr:[[/^~fs/,[.55,.75,.9,1,1]]],neu:[[/^~fs/,5,170,0,6,.62],[/^~fs/,4,-104,0,14,.46]]});
  // Wanzen
  WACHS('runde','klein',14,{neu:[[/^h/,5,0,46,-46,.8]]}); WACHS('dolde','klein',0,{gr:[[/^s/,[.78,.9,1,1,1]]]});
  WACHS('ritter','klein',0,.55,{luft:1.9}); WACHS('maul','klein',10,{gr:[[/^d/,[.8,.9,1,1,1]]]}); WACHS('mosaik','klein',6);
  // Bombardierkäfer
  WACHS('fossil','mittel',0,{gr:[[/^(pl|am)/,KEIM]],neu:[[/^(pl|am)/,5,118,-8,0,.5],[/^(pl|am)/,4,-150,40,0,.46]]});
  WACHS('mohn','mittel',0,{zahl:[[/^~ks/,[4,6,8,8,8]],[/^ka/,[4,6,8,8,8]]]}); WACHS('schlamm','mittel',0,{rand:1.35});
  WACHS('quelle','mittel',46,{klemm:/^wa/,gr:[[/^(pe|mi)/,[.75,.85,1,1.05,1.15]]],neu:[[/^(pe|mi)/,4,-128,6,12,.5],[/^(pe|mi)/,5,122,6,14,.42]]});
  WACHS('spiegel','mittel',22,{gr:[[/^(st|sc|sp)/,JUNG]],neu:[[/^(st|sc)$/,5,168,0,10,.46],[/^(st|sc)$/,4,-150,0,14,.36]]});
  // Mantis
  WACHS('lavendel','riesig',0,{neu:[[/^a/,5,118,14,-24,.95],[/^a/,5,-104,10,-20,.92],[/^a/,4,30,12,-26,.9]]});
  WACHS('ginkgo','riesig',0,{boden:['#dcc872',.5],neu:[[/^r/,5,70,64,-60,.7]]});
  WACHS('geist','riesig',16,{rand:1.2,luft:1.15,boden:['#d0b27c',.55],neu:[[/^ma/,5,208,70,-10,.6],[/^ma/,5,-206,70,-10,.6]]});
  WACHS('orchidee','riesig',12,{luft:1.3,boden:['#4d2145',.6],gr:[[/^(b|li)/,KEIM]],neu:[[/^(b|li)/,4,150,96,-16,.36],[/^(b|li)/,5,-196,60,-16,.46]]});
  // Panzerkäfer
  WACHS('duene','mittel',0,{boden:['#dcd6c4',.4],neu:[[/^d/,5,46,26,-44,.9]]}); WACHS('grotte','groß',0,{boden:['#b0a2d2',.55],fest:(st,P,r) => r > 100 && st === 5 ? {neu:[1,196,0,-6],g:1} : 1});
  WACHS('kaktus','mittel',20,{gr:[[/^(k|p|mi)/,JUNG]]});
  WACHS('pfau','mittel',14,{gr:[[/^(a|n)/,JUNG]],neu:[[/^(a|n)/,5,150,2,10,.42],[/^(a|n)/,4,-148,0,12,.36]]});
  WACHS('achat','groß',26,{gr:[[/^r/,KEIM]],neu:[[/^r/,5,-172,84,-10,.42],[/^r/,4,-120,30,-6,.32]]});
  // Hirschkäfer
  WACHS('buche','groß',-52,{fest:(st,[x],r) => r > 75 && (st < 2 && x > 20 || st < 3 && x > 100) ? false : 1});
  WACHS('frass','groß',38,{gr:[[/^(~hg|ru|ha)/,KEIM]],neu:[[/^(~hg|ru|ha)/,5,-170,0,4,.6]],fest:gross(KEIM,(P,r) => r > 120,{st:5,neu:[.6,-170,0,4]})});
  WACHS('bernstein','riesig',30,{gr:[[/^(gr|be|fl|le|bl)/,KEIM]],neu:[[/^(gr|be|fl|le)/,5,214,52,0,.5],[/^(gr|be|fl|le)/,4,-150,70,0,.4]]});
  WACHS('regenbogen','riesig',0,{gr:[[/^~gr/,[.44,.84,1,1,1.12]]]});
  WACHS('kathedrale','riesig',16,{ab:[[/^or/,2]]});
  // Kreuzungen
  WACHS('glut','mittel',34,{gr:[[/^(fb|ke|ga|li|mu)/,JUNG]],neu:[[/^(fb|ke)/,5,132,104,0,.34],[/^(fb|ke)/,4,-146,118,0,.3]]});
  WACHS('speerwald','mittel',0,{klett:.12,boden:['#6b4a2c',.62],gr:[[/^sp/,[.66,.8,.94,1.06,1.18]]]});
  WACHS('mond','riesig',-60,{luft:1.25,volk:'schatten',allein:1,auf:2});
  // Königin, Lager, Brutstätte
  WACHS('wurzelsaal','mittel',0); WACHS('strohkeller','mittel',0); WACHS('lehmwiegen','mittel',0);
})();

// Reviere wachsen: aus jedem Stufe-5-Raum werden fünf Räume in echter Blockgröße. Schlüssel z. B. 'steinmaske#3V'
// Die Höhle bleibt im Bildmaß 232 hoch, die Blöcke werden kleiner: k = wie viel größer der Raum in Wirklichkeit ist als der Bauplan mit 116er-Blöcken
(() => {
  const {M} = D3, zz = BAU3D.zz, wei = BAU3D.wei, B0 = 116;
  // Blockplan je Größe und Stufe. l: fehlende Ecke links oder rechts oben, damit das Wahrzeichen Platz hat
  const PLAN = {mittel:[['1'],['110','111'],['1110','1111','1111'],['111111','111111','111111'],['1111110','1111110','1111111','1111111']],'groß':[['11'],['1110','1111'],['11110','11111','11111'],['111110','111110','111111','111111'],['11111110','11111111','11111111','11111111']],riesig:[['11','11'],['11110','11111'.slice(1),'11'].slice(0,2),['111111','111111','111111'],['1111111','1111111','1111111','1111111'],['1111111111','1111111111','1111111111','1111111111']]};
  PLAN.klein = PLAN.mittel; PLAN.riesig[1] = ['11111','11111'];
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
  const wuchs = (o,x0) => ({x0,tier:o.tier || 1,riese:o.riese,klemm:o.klemm,allein:o.allein,fest:(st,P,r) => o.rand && r > 25 && !o.drin(P[0],P[1],o.rand) ? false : o.fest ? o.fest(st,P,r) ?? 1 : 1,teil:(h,m,Mx) => { const k = m._k || '', st = h.st; if (window.WLOG && m._c){ const P = M.pkt(Mx,m._c); WLOG.push([k,...P,m._r*Math.hypot(Mx[0],Mx[1],Mx[2])]); }
    if (m._c && (o.rand || o.hoch && o.hoch.test(k))){ const P = M.pkt(Mx,m._c); if (o.rand && m._r > 9 && h.innen(P[0],P[1]) < o.rand || o.hoch && o.hoch.test(k) && (h.innen(P[0]-16,96) < 0 || h.innen(P[0]+16,96) < 0)) return null; }
    for (const [r,a] of o.ab || []) if (r.test(k) && st < a) return null;
    for (const [r,a] of o.zahl || []) if (r.test(k)){ const n = h.zae[r] = (h.zae[r] || 0)+1; if (n > a[st-1]) return null; }
    const um = (x,y,z,g,dx = 0,dy = 0,dz = 0) => M.kette(M.ort(x+dx,y+dy,z+dz),M.gr(g),M.ort(-x,-y,-z),Mx), y0 = h.bodY(x0,-90), L = []; let A = Mx; for (const [r,a,x = x0,y = y0] of o.gr || []) if (r.test(k) && a[st-1] !== 1){ A = um(x,y,-90,a[st-1]); break; } L.push(A); for (const [r,a,dx,dy,dz,g] of o.neu || []) if (r.test(k) && st >= a) L.push(um(x0,y0,-90,g,dx,dy,dz)); return L; }});
  window.WACHS = (art,gr,x0,dichte = 1,o = {}) => { if (typeof dichte === 'object'){ o = dichte; dichte = 1; } const basis = RAUM_ART[art+'V']; for (let st=1;st<=5;st++){ const R0 = PLAN[gr][st-1], ho = R0.length, br = Math.max(...R0.map(r => r.length)), B = 232/ho, k = B0/B, w = br*B, xl = Math.max(w > 464 ? 20-w/2 : -212,Math.min(w > 464 ? 20-w/2 : 252-w,x0-w*(st < 2 ? .5 : .46))), voll = (i,j) => (R0[j] || '')[i] === '1', n = R0.join('').replace(/0/g,'').length, xr = xl+w, y1 = 120;
      const A = [], L = []; for (let j=-1;j<=ho;j++) for (let i=-1;i<=br;i++) (voll(i,j) ? A : L).push([xl+(i+.5)*B,y1-(j+.5)*B]);
      const ab = (x,y,[a,b]) => Math.hypot(Math.max(0,Math.abs(x-a)-B/2),Math.max(0,Math.abs(y-b)-B/2)), fuge = v => ((v%B)+B)%B;
      const form = (x,y) => { let a = 1e9; for (const q of A) a = Math.min(a,ab(x,y,q)); let d = a; if (a === 0){ d = 1e9; for (const q of L) d = Math.min(d,ab(x,y,q)); d = -d; } const f = B/2-Math.max(Math.abs(fuge(x-xl)-B/2),Math.abs(fuge(y1-y)-B/2)); return d-2/k+7/k*Math.exp(-f*f*k*k/60)*Math.exp(-d*d*k*k/260); };
      // Umriss: Punkte an jeder freien Blockkante, mit Richtung nach außen
      const kante = innen => { const U = [], s = 15/k; for (let j=0;j<ho;j++) for (let i=0;i<br;i++) if (voll(i,j)) for (const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]) if (!voll(i+dx,j-dy)) for (let q=s/2;q<B;q+=s){ const cx = xl+(i+.5)*B+dx*B/2+(dy ? q-B/2 : 0), cy = y1-(j+.5)*B+dy*B/2+(dx ? q-B/2 : 0); if (dx < 0 && i === 0 && cy < -112+64/k) continue; let a = -24/k, b = 24/k; for (let z=0;z<9;z++){ const m = (a+b)/2; innen(cx+dx*m,cy+dy*m) > 0 ? a = m : b = m; } U.push([cx+dx*a,cy+dy*a,Math.atan2(dy,dx)]); } return U; };
      // Volk: volle Belegung ausgerechnet, sichtbar höchstens 26, jedes mit eigenem Platz. Größe der Tiere bleibt in Wirklichkeit gleich, je Stufe etwas kräftiger
      const belegt = Math.max(1,Math.floor(n*JE[gr])), zahl = Math.min(belegt,Math.ceil([2,6,11,17,24][st-1]*dichte*(gr === 'klein' ? 1.3 : 1))), Q = {klein:.3,mittel:.34,'groß':.44,riesig:.6}[gr]*(.86+.035*st);
      const volk = (h,L) => { const O = L.filter(o => !o.weg), W = Math.round(zahl*.28), S = zahl-W, re = Math.max(1,Math.min(4,Math.round(S/(br*.9)+.3))), A2 = [], fuss = (x,z) => h.bodY(x,z); for (let i=0;i<S;i++){ const r = i%re, sp = Math.floor(i/re), jeR = Math.ceil(S/re), u = (sp+.5+(r%2 ? .28 : -.12)+.24*(zz(i,4)-.5))/jeR, z = -12/Math.sqrt(k)-r*(re > 2 ? 27 : 40), q = Q/k*(1-.09*r)*(.92+.16*zz(i,7)), x = xl+22/k+(w-44/k)*Math.min(.97,Math.max(.03,u)), li = x < x0; A2.push({...(O[i%O.length].mehr ? {mehr:O[i%O.length].mehr} : {}),x,z,q,ry:(S === 1 || zz(i,9) > .22 ? li : !li) ? -.25-.3*zz(i,5) : Math.PI+.25+.3*zz(i,5),ko:st > 2 && r === 0 && i < re*[0,0,2,3,4][st-1] ? .09*sp : false}); }
        const weg = z => Array.from({length:6},(_,i) => { const x = xl-24+(w+12)*i/5, zv = z+5*Math.sin(i*2); return [x,fuss(x,zv),zv]; }); for (let i=0;i<W;i++) A2.push({weg:weg(-26-20*(i%3)),q:Q*.84/k,tempo:.055/Math.sqrt(br/4)*(.9+.2*zz(i,3)),o:(i+.4*zz(i,6))/W,zur:i%2,ko:false}); return A2; };
      RAUM_ART[art+'#'+st+'V'] = {...basis,...(o.volk ? {leben:h => { basis.leben(h); BAU3D.volk(h,o.volk,[{x:0,z:0}]); }} : {}),form,w:{k,xl,xr,n,zoom:Math.max(1,w/464),belegt,kante,volk,...wuchs({...o,drin:(x,y,m) => form(x,y) < -m},x0)}}; } };
  // Einzelne Tiere außerhalb des Volks (am Wahrzeichen, im Flug): gleiche Stufe und gleiche echte Größe wie alle anderen
  for (const a of Object.keys(TIER3D)) if (typeof TIER3D[a] === 'function' && a !== 'krist'){ const f = TIER3D[a]; TIER3D[a] = (h,x,z,o = {}) => { if (!h || !h.w || o.volk) return f(h,x,z,o); if (h.w.allein || h.st < h.w.tier) return; if (h.w.riese) return f(h,x,z,{...o,st:h.st,q:o.q*h.w.riese[h.st-1]}); const q = o.q/h.w.k, X = o.mat ? o.mat[12] : x, Y = o.mat ? o.mat[13] : o.y === undefined ? h.bodY(x,z)+20 : o.y+92*o.q; if (h.innen(X,Y) < 8 || X < h.w.xl) return; return f(h,x,z,{...o,q,st:o.st === 5 || o.st === undefined ? h.st : o.st,...(o.y !== undefined && !o.mat && o.akt === 'flug' ? {y:o.y+92*(o.q-q)} : {})}); }; }
  WACHS('steinmaske','mittel',40); WACHS('zangenring','mittel',-36); WACHS('geweihbaum','groß',-6,.62); WACHS('baobab','riesig',18,.7);
  const JUNG = [.62,.82,1,1,1], KEIM = [.7,.86,1,1,1], gross = (g,F,o = {}) => (st,P,r) => F(P,r) ? (o.st && st >= o.st ? {neu:o.neu,g:g[st-1]} : g[st-1]) : 1;
  // Ameisen
  WACHS('wald','mittel',18,.5,{volk:'rufa',tier:3});
  WACHS('ross','groß',0,{fest:(st,[x],r) => r > 40 && (st < 2 && x > 20 || st < 3 && x > 120) ? false : 1});
  WACHS('weber','mittel',0,{ab:[[/^wb-/,4],[/^wb/,3]],fest:(st,[x,y],r) => st < 2 && r < 60 && y > 40 ? false : 1});
  WACHS('treib','mittel',-34,{gr:[[/^~trkr/,KEIM]],ab:[[/^~trvh/,3]],neu:[[/^~trkr/,5,172,0,10,.5]],fest:gross(KEIM,(P,r) => r > 140,{st:5,neu:[.5,172,0,10]})});
  WACHS('feuer','klein',-30,{klemm:/^fw/,gr:[[/^(hu|ho)$/,JUNG]],neu:[[/^(hu|ho)$/,5,128,2,16,.52],[/^(hu|ho)$/,4,-112,2,20,.34]]});
  WACHS('dorn','mittel',-34,{gr:[[/^d/,JUNG]],zahl:[[/^d/,[13,20,26,26,26]]],neu:[[/^d/,5,158,16,-8,.5]],fest:gross(JUNG,(P,r) => r > 80 && P[0] < 0,{st:5,neu:[.5,158,16,-8]})});
  WACHS('tresor','groß',44,{gr:[[/^(tu|ri)/,KEIM]],fest:gross(KEIM,(P,r) => r > 80 && P[0] > 60)});
  WACHS('falle','groß',-20,{fest:(st,P,r) => 1});
  WACHS('dom','mittel',0);
  WACHS('stein','riesig',-46,{neu:[[/^(ko|ki|li|au|fu)/,5,218,8,10,.62],[/^(ko|ki|li|au|fu)/,4,172,6,10,.5]]});
  WACHS('herz','riesig',44,{neu:[[/^(pt|pb|pm)/,5,-190,72,10,.5],[/^(pt|pb|pm)/,4,-150,52,10,.42],[/^(pt|pb|pm)/,5,185,30,10,.38]]});
  // Wespen
  WACHS('papier','mittel',-30,{gr:[[/^(hi|et|pf|ha|hb)/,[1,1,1,1,1]]],ab:[[/^et[34]/,3],[/^pf[34]/,3]],tier:2,neu:[[/^(hi|et|pf|ha|hb)/,5,166,108,0,.42]]});
  WACHS('schirm','mittel',-36,{tier:3,zahl:[[/^z/,[14,28,52,52,52]]],neu:[[/^(z|stiel)/,5,160,92,-4,.42]]});
  WACHS('eiche','mittel',-34,{tier:2,ab:[[/^(e|sa)3/,3],[/^(e|sa)2/,2]],neu:[[/^(e|sa)/,5,176,40,-6,.4]]});
  WACHS('fluegel','groß',-24,{tier:3,ab:[[/^wu/,5],[/^~rh/,5],[/^f/,2]]});
  WACHS('schlucht','groß',-20,{hoch:/^b/,tier:3,ab:[[/^spi/,2]]});
  // Termiten
  WACHS('stumpf','klein',-40,{tier:3,gr:[[/^lp/,JUNG]],ab:[[/^lp/,3]],fest:gross(JUNG,(P,r) => r > 140,{st:5,neu:[.5,168,0,14]})});
  WACHS('nase','klein',-52,{gr:[[/^(ne|na|bl)/,KEIM]],neu:[[/^(ne|na|bl)/,5,190,14,0,.42]]});
  WACHS('turm','klein',0,{gr:[[/^t/,[.55,.72,.88,1,1.08]]],ab:[[/^st/,2],[/^ra/,3]]});
  WACHS('pilz','mittel',-30,{gr:[[/^p/,JUNG]],zahl:[[/^p/,[4,7,10,10,10]]],neu:[[/^p/,5,166,0,8,.52]],fest:gross(JUNG,(P,r) => r > 120,{st:5,neu:[.52,166,0,8]})});
  WACHS('druse','klein',0,{ab:[[/^s/,2]]});
  // Schaben
  WACHS('tafel','mittel',0,{neu:[[/^t5$/,5,-40,-140,10,1.7],[/^t5$/,4,-150,-74,10,1.25]]}); WACHS('laubzelt','mittel',0,{neu:[[/^z4/,5,-96,62,14,.7],[/^z4/,5,146,64,20,.66]]}); WACHS('orgel','mittel',0,{gr:[[/^(s|b)/,[.84,.94,1,1,1]]]});
  WACHS('bluete','mittel',0,{gr:[[/^(d|c|kn)/,JUNG,0,112]],neu:[[/^(d|c|kn)/,5,128,96,0,.5],[/^(d|c|kn)/,4,-132,120,0,.38]]});
  WACHS('wipfel','groß',0,{riese:[.42,.6,.8,.92,1]});
  // Ohrwürmer
  WACHS('wiege','mittel',-22,{zahl:[[/^f/,[14,22,30,30,30]]]}); WACHS('rosen','mittel',0);
  WACHS('gipfel','mittel',34,{fest:gross(JUNG,(P,r) => r > 180,{st:5,neu:[.5,-164,0,0]})});
  WACHS('welle','mittel',26,{gr:[[/^~w/,JUNG]],neu:[[/^~w/,5,-96,8,-52,.62]]});
  WACHS('krater','groß',8,{gr:[[/^(wr|so|za|la|tr)/,[.52,.76,1,1,1],8,26]],zahl:[[/^so/,[4,6,8,8,8]]]});
  // Heuschrecken
  WACHS('konzert','mittel',34,{zahl:[[/^~s/,[4,7,10,10,10]]]});
  WACHS('nessel','mittel',-36,{zahl:[[/^n/,[7,11,15,15,15]]]});
  WACHS('faecher','mittel',0,{gr:[[/^(p|na)/,KEIM]],neu:[[/^(p|na)/,5,20,74,-46,.55]]});
  WACHS('windhose','mittel',40);
  WACHS('leucht','groß',-48,{gr:[[/^~fs/,[.55,.75,.9,1,1]]],neu:[[/^~fs/,5,170,0,6,.62],[/^~fs/,4,-104,0,14,.46]]});
  // Wanzen
  WACHS('runde','klein',14,{neu:[[/^h/,5,0,46,-46,.8]]}); WACHS('dolde','klein',0,{gr:[[/^s/,[.78,.9,1,1,1]]]});
  WACHS('ritter','klein',0); WACHS('maul','klein',10,{gr:[[/^d/,[.8,.9,1,1,1]]]}); WACHS('mosaik','klein',6);
  // Bombardierkäfer
  WACHS('fossil','mittel',0,{gr:[[/^(pl|am)/,KEIM]],neu:[[/^(pl|am)/,5,118,-8,0,.5],[/^(pl|am)/,4,-150,40,0,.46]]});
  WACHS('mohn','mittel',0,{zahl:[[/^~ks/,[4,6,8,8,8]],[/^ka/,[4,6,8,8,8]]]}); WACHS('schlamm','mittel',0);
  WACHS('quelle','mittel',46,{klemm:/^wa/,gr:[[/^(pe|mi)/,[.75,.85,1,1.05,1.15]]],neu:[[/^(pe|mi)/,4,-128,6,12,.5],[/^(pe|mi)/,5,122,6,14,.42]]});
  WACHS('spiegel','mittel',22,{gr:[[/^(st|sc|sp)/,JUNG]],neu:[[/^(st|sc)$/,5,168,0,10,.46],[/^(st|sc)$/,4,-150,0,14,.36]]});
  // Mantis
  WACHS('lavendel','riesig',0,{neu:[[/^a/,5,118,14,-24,.95],[/^a/,5,-104,10,-20,.92],[/^a/,4,30,12,-26,.9]]});
  WACHS('ginkgo','riesig',0,{neu:[[/^r/,5,70,64,-60,.7]]});
  WACHS('geist','riesig',16,{neu:[[/^ma/,5,208,70,-10,.6],[/^ma/,5,-206,70,-10,.6]]});
  WACHS('orchidee','riesig',12,{gr:[[/^(b|li)/,KEIM]],neu:[[/^(b|li)/,4,150,96,-16,.36],[/^(b|li)/,5,-196,60,-16,.46]]});
  // Panzerkäfer
  WACHS('duene','mittel',0,{neu:[[/^d/,5,46,26,-44,.9]]}); WACHS('grotte','groß',0,{fest:(st,P,r) => r > 100 && st === 5 ? {neu:[1,196,0,-6],g:1} : 1});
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
  WACHS('speerwald','mittel',0,{gr:[[/^sp/,[.72,.86,1,1,1]]]});
  WACHS('mond','riesig',-60,{volk:'schatten',allein:1});
  // Königin, Lager, Brutstätte
  WACHS('wurzelsaal','mittel',0); WACHS('strohkeller','mittel',0); WACHS('lehmwiegen','mittel',0);
})();

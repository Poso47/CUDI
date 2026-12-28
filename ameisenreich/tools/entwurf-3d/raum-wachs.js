// Reviere wachsen: aus jedem Stufe-5-Raum werden fünf Räume in echter Blockgröße. Schlüssel z. B. 'steinmaske#3V'
// Die Höhle bleibt im Bildmaß 232 hoch, die Blöcke werden kleiner: k = wie viel größer der Raum in Wirklichkeit ist als der Bauplan mit 116er-Blöcken
(() => {
  const {M} = D3, zz = BAU3D.zz, wei = BAU3D.wei, B0 = 116;
  // Blockplan je Größe und Stufe. l: fehlende Ecke links oder rechts oben, damit das Wahrzeichen Platz hat
  const PLAN = {mittel:[['1'],['110','111'],['1110','1111','1111'],['111111','111111','111111'],['1111110','1111110','1111111','1111111']],'groß':[['11'],['1110','1111'],['11110','11111','11111'],['111110','111110','111111','111111'],['11111110','11111111','11111111','11111111']],riesig:[['11','11'],['11110','11111'.slice(1),'11'].slice(0,2),['111111','111111','111111'],['1111111','1111111','1111111','1111111'],['1111111111','1111111111','1111111111','1111111111']]};
  PLAN.klein = PLAN.mittel; PLAN.riesig[1] = ['11111','11111'];
  const JE = {klein:4,mittel:2,'groß':1,riesig:.5};
  // art: Raum ohne V, gr: Größe des Tiers, x0: Mitte des Wahrzeichens
  window.WACHS = (art,gr,x0,dichte = 1) => { const basis = RAUM_ART[art+'V']; for (let st=1;st<=5;st++){ const R0 = PLAN[gr][st-1], ho = R0.length, br = Math.max(...R0.map(r => r.length)), B = 232/ho, k = B0/B, w = br*B, xl = Math.max(w > 464 ? 20-w/2 : -212,Math.min(w > 464 ? 20-w/2 : 252-w,x0-w*(st < 2 ? .5 : .46))), voll = (i,j) => (R0[j] || '')[i] === '1', n = R0.join('').replace(/0/g,'').length, xr = xl+w, y1 = 120;
      const A = [], L = []; for (let j=-1;j<=ho;j++) for (let i=-1;i<=br;i++) (voll(i,j) ? A : L).push([xl+(i+.5)*B,y1-(j+.5)*B]);
      const ab = (x,y,[a,b]) => Math.hypot(Math.max(0,Math.abs(x-a)-B/2),Math.max(0,Math.abs(y-b)-B/2)), fuge = v => ((v%B)+B)%B;
      const form = (x,y) => { let a = 1e9; for (const q of A) a = Math.min(a,ab(x,y,q)); let d = a; if (a === 0){ d = 1e9; for (const q of L) d = Math.min(d,ab(x,y,q)); d = -d; } const f = B/2-Math.max(Math.abs(fuge(x-xl)-B/2),Math.abs(fuge(y1-y)-B/2)); return d-2/k+7/k*Math.exp(-f*f*k*k/60)*Math.exp(-d*d*k*k/260); };
      // Umriss: Punkte an jeder freien Blockkante, mit Richtung nach außen
      const kante = innen => { const U = [], s = 15/k; for (let j=0;j<ho;j++) for (let i=0;i<br;i++) if (voll(i,j)) for (const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0]]) if (!voll(i+dx,j-dy)) for (let q=s/2;q<B;q+=s){ const cx = xl+(i+.5)*B+dx*B/2+(dy ? q-B/2 : 0), cy = y1-(j+.5)*B+dy*B/2+(dx ? q-B/2 : 0); if (dx < 0 && i === 0 && cy < -112+64/k) continue; let a = -24/k, b = 24/k; for (let z=0;z<9;z++){ const m = (a+b)/2; innen(cx+dx*m,cy+dy*m) > 0 ? a = m : b = m; } U.push([cx+dx*a,cy+dy*a,Math.atan2(dy,dx)]); } return U; };
      // Volk: volle Belegung ausgerechnet, sichtbar höchstens 26, jedes mit eigenem Platz. Größe der Tiere bleibt in Wirklichkeit gleich, je Stufe etwas kräftiger
      const belegt = Math.max(1,Math.floor(n*JE[gr])), zahl = Math.min(belegt,Math.ceil([2,6,11,17,24][st-1]*dichte)), Q = {klein:.24,mittel:.34,'groß':.44,riesig:.6}[gr]*(.86+.035*st);
      const volk = (h,L) => { const O = L.filter(o => !o.weg), W = Math.round(zahl*.28), S = zahl-W, re = Math.max(1,Math.min(4,Math.round(S/(br*.9)+.3))), A2 = [], fuss = (x,z) => h.bodY(x,z); for (let i=0;i<S;i++){ const r = i%re, sp = Math.floor(i/re), jeR = Math.ceil(S/re), u = (sp+.5+(r%2 ? .28 : -.12)+.24*(zz(i,4)-.5))/jeR, z = -12/Math.sqrt(k)-r*(re > 2 ? 27 : 40), q = Q/k*(1-.09*r)*(.92+.16*zz(i,7)), x = xl+22/k+(w-44/k)*Math.min(.97,Math.max(.03,u)), li = x < x0; A2.push({...(O[i%O.length].mehr ? {mehr:O[i%O.length].mehr} : {}),x,z,q,ry:(S === 1 || zz(i,9) > .22 ? li : !li) ? -.25-.3*zz(i,5) : Math.PI+.25+.3*zz(i,5),ko:st > 2 && r === 0 && i < re*[0,0,2,3,4][st-1] ? .09*sp : false}); }
        const weg = z => Array.from({length:6},(_,i) => { const x = xl-24+(w+12)*i/5, zv = z+5*Math.sin(i*2); return [x,fuss(x,zv),zv]; }); for (let i=0;i<W;i++) A2.push({weg:weg(-26-20*(i%3)),q:Q*.84/k,tempo:.055/Math.sqrt(br/4)*(.9+.2*zz(i,3)),o:(i+.4*zz(i,6))/W,zur:i%2,ko:false}); return A2; };
      RAUM_ART[art+'#'+st+'V'] = {...basis,form,w:{k,xl,xr,n,zoom:Math.max(1,w/464),belegt,kante,volk}}; } };
  WACHS('steinmaske','mittel',40); WACHS('zangenring','mittel',-36); WACHS('geweihbaum','groß',-6,.62); WACHS('baobab','riesig',18,.7);
})();

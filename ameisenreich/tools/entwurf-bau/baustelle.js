// Sichtbarer Bau, zweite Fassung: Man sieht jeden gebrachten Klumpen. Abstecken, Gerüst Zweig für Zweig, Klumpen für Klumpen, glatt streichen, einrichten.
// Entsteht aus dem fertigen Raumbild, gilt darum für jede Art, Kreuzung, Mutation, Lager und Brutstätte
const BR = 6, BK = 5, KL = BR*BK, H0 = (i,n) => hash2(i,n,11);   // je Block 6 Reihen mit 5 Klumpen, je Futterportion zwei Reihen
function zweig(x,a,b,c,d,w,s,t = 1){ if (t <= 0) return; c = a+(c-a)*t; d = b+(d-b)*t; const mx = (a+c)/2+(hash2(s,3,1)-.5)*w*5, my = (b+d)/2+(hash2(s,5,2)-.5)*w*3; for (const [f,k] of [['#24100a',w*1.8],['#8a5a32',w]]){ x.strokeStyle = f; x.lineWidth = k; x.beginPath(); x.moveTo(a,b); x.quadraticCurveTo(mx,my,c,d); x.stroke(); } x.strokeStyle = '#c08a50'; x.lineWidth = w*.32; x.beginPath(); x.moveTo(a-w*.2,b); x.quadraticCurveTo(mx-w*.25,my,c-w*.2,d); x.stroke(); }
function lehmK(x,a,b,r,c,s,nass){ x.beginPath(); for (let i=0;i<8;i++){ const t = i/8*6.283+hash2(s,i,4), q = r*(.84+hash2(s,i,7)*.32); x[i ? 'lineTo' : 'moveTo'](a+Math.cos(t)*q*1.2,b+Math.sin(t)*q*.9); } x.closePath(); x.fillStyle = c; x.fill(); x.strokeStyle = '#24100a'; x.lineWidth = r*.24; x.stroke(); x.fillStyle = 'rgba(30,8,2,.28)'; x.beginPath(); x.ellipse(a+r*.2,b+r*.36,r*.7,r*.3,0,0,6.283); x.fill(); if (nass){ x.fillStyle = 'rgba(255,240,214,.75)'; x.beginPath(); x.ellipse(a-r*.35,b-r*.34,r*.26,r*.14,-.5,0,6.283); x.fill(); } }
function baustellen(c,L,tt,ein = 0){
  const N = c.nest, {ts,ox,oy} = L, Zo = {}; for (let i=0;i<N.rv.length;i++) if (N.rv[i] && N.t[i] === 0) (Zo[N.rv[i]] = Zo[N.rv[i]] || []).push(i);
  for (const k in Zo){ const id = +k, T = Zo[k]; if (T.every(i => N.fit[i])) continue; const r = raumBild(c,id); if (!r) continue; const b = r.b, S = new Set(T), zu = (x,y) => inNest(x,y) && S.has(nIdx(x,y)), trocken = mixC(r.c0,'#b07a4c',.4), nass = mixC(r.c0,'#5a2c14',.62), hoch = i => N.fit[i] ? 1 : Math.min(1,(N.pr[i] || 0)/BAU.zeit);
    const X = i => ox+(i%NW)*ts, Y = i => oy+((i/NW)|0)*ts, u = ts/NB, w = ts*.032; ctx.save(); if (NEST.p){ ctx.translate(ox,oy); ctx.scale(u,u); ctx.clip(NEST.p); ctx.scale(1/u,1/u); ctx.translate(-ox,-oy); } ctx.lineJoin = ctx.lineCap = 'round';
    const da = T.map(i => hoch(i)).reduce((s,v) => s+v,0)/T.length;
    // 1. Abgesteckt: kleine Steinchen am Rand zeigen den Umriss
    for (const i of T) for (const [dx,dy,n] of [[-1,0,0],[1,0,1],[0,-1,2]]) if (!zu(i%NW+dx,((i/NW)|0)+dy) && !hoch(i)) for (let q=0;q<4;q++){ const v = (q+.5)/4, j = (H0(i,q+n*7)-.5)*ts*.07; lehmK(ctx,n < 2 ? X(i)+ts*(n ? .95 : .05)+j : X(i)+ts*v,n < 2 ? Y(i)+ts*v : Y(i)+ts*.06+j,ts*.034,q%2 ? '#d8b88a' : '#b98e60',i*9+q); }
    // 2. Gerüst: Zweig für Zweig, steht immer eine Reihe voraus
    for (const i of T){ const q = hoch(i), un = nIdx(i%NW,((i/NW)|0)+1), g = q > 0 ? 1 : S.has(un) ? Math.max(0,Math.min(1,(hoch(un)-.35)/.5)) : ein; if (q >= 1 || g <= 0) continue; const x = X(i), y = Y(i), h = n => H0(i,n)-.5, z = n => Math.max(0,Math.min(1,g*4-n));
      zweig(ctx,x+ts*(.16+h(1)*.1),y+ts*.98,x+ts*(.2+h(2)*.14),y+ts*(.08+h(3)*.1),w,i,z(0)); zweig(ctx,x+ts*(.76+h(4)*.12),y+ts*.98,x+ts*(.72+h(5)*.16),y+ts*(.12+h(6)*.14),w*.9,i+9,z(1)); zweig(ctx,x-ts*.04,y+ts*(.66+h(7)*.12),x+ts*1.04,y+ts*(.56+h(8)*.12),w*.85,i+17,z(2)); zweig(ctx,x+ts*.98,y+ts*(.3+h(9)*.1),x+ts*.03,y+ts*(.24+h(10)*.12),w*.8,i+31,z(3)); }
    // 3. Klumpen für Klumpen. Unten schon glatt gestrichen im Baustoff der Art, oben noch roh und feucht
    const Q = [], P = new Path2D(), offen = (x,y) => inNest(x,y) && !zu(x,y) && N.t[nIdx(x,y)] === 0; for (const i of T){ const q = hoch(i); if (!q) continue; const n = Math.round(q*KL), glatt = q >= 1 ? BR : Math.max(0,Math.floor(n/BK)-1.35), x = X(i), y = Y(i)+ts; if (glatt > 0) P.rect(x-.6,y-ts*glatt/BR,ts+1.2,ts*glatt/BR+.8);
      for (const [d,e] of [[-1,0],[1,1]]) if (glatt > 0 && offen(i%NW+d,(i/NW)|0)) for (let v=.5;v<glatt;v++) Q.push([x+ts*(e+(H0(i,v*4+e)-.5)*.09),y-ts*(v+(H0(i,v*6+e)-.5)*.3)/BR,ts*(.078+H0(i,v*8)*.03),9,i*50+v*2+e]);
      if (q < 1) for (let m=0;m<n;m++){ const R = (m/BK)|0, s = m%BK; if (R < Math.floor(glatt)) continue; const dreh = R%2 ? BK-1-s : s; Q.push([x+ts*((dreh+.5+(R%2 ? .22 : -.1))/BK+(H0(i,m)-.5)*.04),y-ts*((R+.46)/BR+(H0(i,m+40)-.5)*.02),ts*(.088+H0(i,m+80)*.02),(n-m)/BK,i*50+m]); } }
    ctx.save(); ctx.clip(P); ctx.drawImage(r.t,ox+b.x*ts,oy+b.y*ts,b.w*ts,b.h*ts); ctx.restore();
    for (const [x,y,q,alt,s] of Q) lehmK(ctx,x,y,q,mixC(nass,trocken,Math.min(1,alt/2.2)),s,alt < .5);
    // 4. Einrichtung kommt zuletzt, ein Stück nach dem anderen
    const e = Math.max(0,Math.min(1,(da-.86)/.12)); if (e > 0){ ctx.save(); ctx.beginPath(); ctx.rect(ox+b.x*ts,oy+(b.y+b.h*(1-e))*ts,b.w*ts,b.h*e*ts); ctx.clip(); ctx.clip(P); ctx.drawImage(r.d,ox+b.x*ts,oy+b.y*ts,b.w*ts,b.h*ts); ctx.restore(); }
    ctx.restore();
    // 5. Stand: gebrachte Klumpen von allen, je Block drei
    const xs = T.map(i => i%NW), mx = ox+(Math.min(...xs)+Math.max(...xs)+1)/2*ts, my = oy+Math.min(...T.map(i => (i/NW)|0))*ts-ts*.3, ist = T.reduce((s,i) => s+Math.floor(hoch(i)*3+1e-6),0), txt = ist+' / '+T.length*3; ctx.font = `800 ${Math.round(ts*.36)}px Grandstander,Fredoka,sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(txt).width, l = mx-(tw+ts*.42)/2; klumpen([['crumb',l+ts*.12,my-ts*.02,id]],ts*.15); ctx.lineJoin = 'round'; ctx.strokeStyle = '#24100a'; ctx.lineWidth = ts*.11; ctx.strokeText(txt,l+ts*.4,my); ctx.fillStyle = '#ffe9b0'; ctx.fillText(txt,l+ts*.4,my);
  }
}

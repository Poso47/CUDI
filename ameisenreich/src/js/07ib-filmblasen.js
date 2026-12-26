// Sprechblasen über dem 3D-Film: von Hand getuscht, folgen dem Mund. Sätze und Lagen kommen aus FILMBLASEN (tools/blasen-legen.mjs)
const FBLASE = (() => {
 const TAU = Math.PI*2, S = Math.sin, C = Math.cos, kl = (a,b,x) => Math.max(0,Math.min(1,(x-a)/(b-a)));
 // Papier, Tusche, Strichstärke je Sprecher. Karmina kantig, Lavinia geschwungen, Nyxara schmal und ruhig, Soldaten einfach
 const ART = {K:['#ffe9c8','#2a0a06',6.5],L:['#fff3c4','#3a2206',5],N:['#e9e8f6','#12102a',3.4],a:['#fbe6cc','#2a0f08',5],b:['#fdf0c8','#33200a',4.4],s:['#e6e6f2','#16142c',3.6],j:['#fff0d2','#2a0f08',5.5]};
 const wuerfel = n => () => (n = (n*16807)%2147483647)/2147483647;
 const L = {}; for (const f in FILMBLASEN) L[f] = FILMBLASEN[f].map((q,i) => { const T = []; for (let j = 0; j < q[6].length; j += 5) T.push(q[6].slice(j,j+5)); return {von:q[0],bis:q[1],art:q[2],w:q[3],h:q[4],z:q[5].split('|'),T,nr:i*37+(f === 'teil2' ? 911 : 11)}; });
 // Umriss um den Mittelpunkt, Punkte im Uhrzeigersinn. weit = wie viel größer die Tusche hinter dem Papier steht
 const umriss = (b,weit,seed) => { const R = wuerfel(b.nr*131+seed), a = b.w/2+weit, c = b.h/2+weit, P = [];
  if (b.art === 'K' || b.art === 'j'){ for (const [u,v] of [[-1,-.55],[-.86,-1],[-.2,-1.06],[.42,-.96],[.93,-1],[1,-.3],[.97,.72],[.8,1],[.1,.97],[-.5,1.05],[-.95,.9],[-1.02,.2]]) P.push([u*a+(R()-.5)*9,v*c+(R()-.5)*7]); return P; }
  const n = b.art === 'L' ? 44 : 32, ruhig = b.art === 'N' || b.art === 's', e = ruhig ? .6 : b.art === 'L' ? .58 : .64, F = wuerfel(b.nr*53+7), f1 = F()*TAU, f2 = F()*TAU, f3 = F()*TAU, m = ruhig ? .6 : 1;   // große Beulen je Blase fest, das Zittern der Hand je Umriss neu
  for (let i = 0; i < n; i++){ const w = i/n*TAU-Math.PI, x = C(w), y = S(w), wl = (b.art === 'L' ? Math.abs(S(i/n*Math.PI*11))*7-3 : 0)+m*(4*S(2*w+f1)+3*S(3*w+f2)+2*S(5*w+f3)), q = ruhig ? 1.2 : 2.4; P.push([Math.sign(x)*Math.abs(x)**e*(a+wl)+(R()-.5)*q,Math.sign(y)*Math.abs(y)**e*(c+wl*.7)+(R()-.5)*q]); } return P; };
 // Zipfel einsetzen: wächst aus der Kante, die dem Mund am nächsten liegt
 const mitZipfel = (P,ziel,breite,weit,bieg) => { const [zx,zy] = ziel, d = Math.hypot(zx,zy) || 1, ux = zx/d, uy = zy/d; let i0 = 0, b = -1e9; P.forEach((p,i) => { const l = Math.hypot(p[0],p[1]), k = (p[0]*ux+p[1]*uy)/l; if (k > b){ b = k; i0 = i; } });
  const n = P.length, w0 = Math.atan2(uy,ux), rand = P[i0], l = Math.hypot(rand[0],rand[1])*.97, m = [ux*l,uy*l], q = [-uy,ux], A = [m[0]-q[0]*(breite+weit),m[1]-q[1]*(breite+weit)], B = [m[0]+q[0]*(breite+weit),m[1]+q[1]*(breite+weit)], um = p => { let a = Math.atan2(p[1],p[0])-w0; return Math.atan2(S(a),C(a)); }, wa = Math.abs(um(A))+.03, wb = Math.abs(um(B))+.03;
  const rest = P.map(p => [p,um(p)]).filter(([,a]) => a > wb || a < -wa).sort((u,v) => (u[1] < 0 ? u[1]+TAU : u[1])-(v[1] < 0 ? v[1]+TAU : v[1])).map(u => u[0]);
  return {rest,A,B,T:[zx+ux*weit*1.6,zy+uy*weit*1.6],K:[(m[0]+zx)/2+q[0]*bieg,(m[1]+zy)/2+q[1]*bieg],n}; };
 const zug = (x,o,kantig) => { const P = [o.B,...o.rest,o.A]; x.beginPath(); x.moveTo(o.T[0],o.T[1]); x.quadraticCurveTo(o.K[0]+(o.B[0]-o.A[0])*.12,o.K[1]+(o.B[1]-o.A[1])*.12,P[0][0],P[0][1]);
  if (kantig) for (const p of P.slice(1)) x.lineTo(p[0],p[1]); else { for (let i = 1; i < P.length-1; i++) x.quadraticCurveTo(P[i][0],P[i][1],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2); x.lineTo(o.A[0],o.A[1]); }
  x.quadraticCurveTo(o.K[0]-(o.B[0]-o.A[0])*.12,o.K[1]-(o.B[1]-o.A[1])*.12,o.T[0],o.T[1]); x.closePath(); };
 const lage = (b,t) => { const T = b.T; let i = 0; while (i < T.length-2 && T[i+1][0] <= t) i++; const A = T[i], B = T[Math.min(T.length-1,i+1)], u = B[0] > A[0] ? kl(A[0],B[0],t) : 0, P = T[Math.max(0,i-1)], N = T[Math.min(T.length-1,i+2)];
  return [1,2,3,4].map(j => { const a = A[j], c = B[j], m = (c-P[j])/2, n = (N[j]-a)/2, v = u*u, w = v*u; return (2*w-3*v+1)*a+(w-2*v+u)*m+(3*v-2*w)*c+(w-v)*n; }); };
 const male = (x,b,t) => { const s = t-b.von, raus = kl(b.bis-.16,b.bis,t), auf = kl(0,.24,s), z = raus ? 1-raus*.25 : s < .42 ? 1-Math.exp(-s*13)*C(s*17)*.62 : 1, al = Math.min(kl(0,.07,s),1-raus); if (al <= 0) return;
  const [mx,my,bx,by] = lage(b,t), [pap,tus,st] = ART[b.art], dx = mx-bx, dy = my-by, d = Math.hypot(dx,dy) || 1, ex = Math.min((b.w/2)/Math.abs(dx/d || 1e-6),(b.h/2)/Math.abs(dy/d || 1e-6)), len = Math.max(ex+12,Math.min(d-(b.art === 'K' || b.art === 'L' ? 32 : 22),ex+165)), ziel = [dx/d*len,dy/d*len], R = wuerfel(b.nr*7+3), br = b.art === 'K' ? 17 : b.art === 'L' ? 14 : b.art === 'N' || b.art === 's' ? 8 : 12, bg = (R() < .5 ? -1 : 1)*(b.art === 'K' ? 3 : b.art === 'N' ? 16 : 11), kant = b.art === 'K' || b.art === 'j';
  x.save(); x.globalAlpha = al; x.translate(bx+ziel[0]*(1-z)*.8,by+ziel[1]*(1-z)*.8); x.scale(z,z); x.rotate((R()-.5)*.035+(1-auf)*.05); x.lineJoin = 'round';
  const aussen = mitZipfel(umriss(b,st,5),ziel,br,st*.75,bg), innen = mitZipfel(umriss(b,0,23),ziel,br,0,bg);
  x.save(); x.translate(4,7); zug(x,aussen,kant); x.fillStyle = 'rgba(12,2,6,.34)'; x.fill(); x.restore();
  zug(x,aussen,kant); x.fillStyle = tus; x.fill(); zug(x,innen,kant); x.fillStyle = pap; x.fill();
  // Schattenrand unten: dieselbe Form noch einmal, nach oben links versetzt und heller. Dazu bei Nyxara ein feiner Seidenfaden als zweite Linie
  x.save(); zug(x,innen,kant); x.clip(); x.fillStyle = tus; x.globalAlpha = al*.1; x.fill(); x.globalAlpha = al; x.translate(-3-R()*2,-5-R()*2); zug(x,mitZipfel(umriss(b,0,71),ziel,br,2,bg),kant); x.fillStyle = pap; x.fill(); x.restore();
  if (b.art === 'N'){ const P = umriss(b,-8,31); x.save(); x.strokeStyle = tus; x.globalAlpha = al*.3; x.lineWidth = 1.5; x.beginPath(); P.forEach((p,i) => { const q = P[(i+1)%P.length]; x[i ? 'quadraticCurveTo' : 'moveTo'](...(i ? [p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2] : [(p[0]+q[0])/2,(p[1]+q[1])/2])); }); x.stroke(); x.restore(); }
  x.fillStyle = tus; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 37px Grandstander, Fredoka'; b.z.forEach((q,i) => { x.save(); x.translate((R()-.5)*7,(i-(b.z.length-1)/2)*41+3); x.rotate((R()-.5)*.018); x.fillText(q,0,0); x.restore(); }); x.restore(); };
 return {L,jetzt:(f,t) => (L[f] || []).filter(b => t >= b.von && t < b.bis),zeichne(x,f,t){ for (const b of L[f] || []) if (t >= b.von && t < b.bis) male(x,b,t); }};
})();

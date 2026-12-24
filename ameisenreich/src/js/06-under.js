// ---------- Bau-Ansicht: Ameisenfarm-Kasten mit Erde, Gängen und Kammern ----------
let underBg = null, underKey = '', underAnts = [], carriers = [], worms = null, distCache = {};
const ncam = {ts:30, x:NW/2, y:4};   // Nahansicht im Revier-Spiel: Blockgröße in Pixeln und Mittelpunkt in Blöcken
const CAMZ = 78;   // größte Blockgröße
let camAuto = true, camBox = 0;   // Kamera folgt dem Nest, bis man selbst zoomt oder schiebt
function camZiel(){   // Ausschnitt um alles Gegrabene. Der erste Gang nach oben zählt nicht, am Anfang ist man nah bei der Königin
  const c = G.colonies[0], N = c.nest, q = c.chambers[0], cx = NW>>1; let a = q.gx, b = q.gx+2, o = q.gy, u = q.gy+2;
  for (let i=0;i<N.t.length;i++) if (N.t[i] === 0){ const x = i%NW, y = (i/NW)|0; if (x === cx && y < q.gy && !N.rv[i] && !(y && (N.t[i-1] === 0 || N.t[i+1] === 0))) continue; a = Math.min(a,x); b = Math.max(b,x+1); o = Math.min(o,y); u = Math.max(u,y+1); }
  const nah = Math.min(CAMZ,Math.max(50,VH/5.4)), ts = Math.max(nestFit(),Math.min(nah,VW/(b-a+5),VH/(u-o+2.8)));
  return {ts, x:(a+b)/2, y:(o+u)/2-26/ts, n:(b-a)*(u-o)+(b-a)*.01};
}
function camStart(){ const z = camZiel(); ncam.ts = z.ts; ncam.x = z.x; ncam.y = z.y; camAuto = true; camBox = z.n; }
function camFolgt(){   // weich nachziehen, nie während ein Finger drückt oder ein Feld offen ist
  if (pts.size || modal || rpan || rtool.k === 'queen') return; const z = camZiel();
  if (z.n > camBox){ camBox = z.n; if (!camAuto && z.ts < ncam.ts) camAuto = true; } if (!camAuto) return; if (rtool.k === 'bau') z.y += $('bauwahl').offsetHeight*.42/z.ts;   // die Baufläche bleibt über dem Feld sichtbar
  const d = Math.abs(z.ts-ncam.ts), k = .035; if (d > .15) ncam.ts += (z.ts-ncam.ts)*k; else ncam.ts = z.ts; ncam.x += (z.x-ncam.x)*k; ncam.y += (z.y-ncam.y)*k;
}
const nestFit = () => Math.max(8, Math.floor(Math.min((VW-20)/(NW+1.4), (VH-20)/(NH+3.6))));
function nestLayout(){
  if (G && !G.demo && G.colonies[0].rev){
    const lo = nestFit(), ts = Math.round(ncam.ts = Math.max(lo, Math.min(CAMZ, ncam.ts))), fr = Math.max(7, Math.min(16, Math.round(ts*.6))), sky = Math.round(ts*2.2), W = NW*ts, H = NH*ts;
    const cl = (v,a,b) => a > b ? (a+b)/2 : Math.max(a, Math.min(b, v)), px = 16+fr;
    const ox = Math.round(cl(VW/2-ncam.x*ts, VW-W-px, px)), oy = Math.round(cl(VH*.46-ncam.y*ts, VH-H-px-40, sky+fr+84));
    ncam.x = (VW/2-ox)/ts; ncam.y = (VH*.46-oy)/ts;
    return {ts, fr, sky, W, H, ox, oy, rx:0, ry:0};
  }
  const side = VW >= 760 ? 300 : 0, pad = 10;
  const ts = Math.max(8, Math.floor(Math.min((VW-side-2*pad)/(NW+1.4), (VH-2*pad)/(NH+3.6))));
  const fr = Math.max(7, Math.min(16, Math.round(ts*.6))), sky = Math.round(ts*2.2), W = NW*ts, H = NH*ts;
  const ox = Math.round((VW-side-W)/2), oy = side ? Math.round((VH-H-sky)/2 + sky*.5 + 2) : sky+fr+8;
  return {ts, fr, sky, W, H, ox, oy, rx:0, ry:0};
}
const tileC = (L,i) => ({x:L.ox+(i%NW+.5)*L.ts, y:L.oy+(((i/NW)|0)+.5)*L.ts});
function nestPick(sx,sy){ const L = nestLayout(), x = Math.floor((sx-L.ox)/L.ts), y = Math.floor((sy-L.oy)/L.ts); return inNest(x,y) ? {x,y} : null; }
const vwh = () => ({w:VW, h:VH});
// Umriss von Feldern als weiche, natürliche Linie. Gegraben wird im Raster, zu sehen ist nur Erde.
const fNoise = (x,y) => .05*Math.sin(x*2.1+1.3)*Math.cos(y*2.7+.4)+.035*Math.sin(x*5.3+y*4.1);
function fieldPath(pred, ts, th=.53, noise=1){
  const S = ts < 16 ? 3 : 4, W1 = NW+2, H1 = NH+2, F = new Float32Array(W1*H1);
  for (let y=0;y<H1;y++) for (let x=0;x<W1;x++) F[y*W1+x] = pred(x-1,y-1) ? 1 : 0;
  const w = (NW+1)*S+1, h = (NH+1)*S+1, V = new Float32Array(w*h);   // Proben von Feldmitte -1 bis NW
  for (let j=0;j<h;j++) for (let i=0;i<w;i++){ const fx = i/S, fy = j/S, x0 = Math.min(W1-2,fx|0), y0 = Math.min(H1-2,fy|0), u = fx-x0, v = fy-y0, k = y0*W1+x0;
    const val = (F[k]*(1-u)+F[k+1]*u)*(1-v)+(F[k+W1]*(1-u)+F[k+W1+1]*u)*v; V[j*w+i] = val-th+(val > .02 && val < .98 ? noise*fNoise(fx,fy) : 0); }
  const nx = new Map(), P = new Map(), pt = (i,j,ver) => { const key = 2*(j*w+i)+(ver ? 1 : 0); if (!P.has(key)){ const a = V[j*w+i], b = ver ? V[(j+1)*w+i] : V[j*w+i+1], k = a/(a-b); P.set(key, [((i+(ver ? 0 : k))/S-.5)*ts, ((j+(ver ? k : 0))/S-.5)*ts]); } return key; };
  for (let j=0;j<h-1;j++) for (let i=0;i<w-1;i++){ const k = j*w+i, m = (V[k] > 0 ? 1 : 0)|(V[k+1] > 0 ? 2 : 0)|(V[k+w+1] > 0 ? 4 : 0)|(V[k+w] > 0 ? 8 : 0); if (!m || m === 15) continue;
    const T = () => pt(i,j,0), B = () => pt(i,j+1,0), L = () => pt(i,j,1), R = () => pt(i+1,j,1), go = (a,b) => nx.set(a,b);
    if (m === 1 || m === 5) go(L(),T()); if (m === 14) go(T(),L()); if (m === 2 || m === 10) go(T(),R()); if (m === 13) go(R(),T()); if (m === 4 || m === 5) go(R(),B()); if (m === 11) go(B(),R());
    if (m === 8 || m === 10) go(B(),L()); if (m === 7) go(L(),B()); if (m === 3) go(L(),R()); if (m === 12) go(R(),L()); if (m === 6) go(T(),B()); if (m === 9) go(B(),T()); }
  const out = new Path2D();
  while (nx.size){ const s0 = nx.keys().next().value, l = []; let k = s0; while (nx.has(k)){ l.push(P.get(k)); const q = nx.get(k); nx.delete(k); k = q; }
    if (l.length < 3) continue; const mid = (a,b) => [(a[0]+b[0])/2,(a[1]+b[1])/2], m0 = mid(l[l.length-1],l[0]); out.moveTo(m0[0],m0[1]); for (let q=0;q<l.length;q++){ const m1 = mid(l[q],l[(q+1)%l.length]); out.quadraticCurveTo(l[q][0],l[q][1],m1[0],m1[1]); } out.closePath(); }
  return out;
}
const pathCache = {};
function cachedPath(name, arr, val, ts, th, noise){   // nur neu rechnen, wenn sich die Felder geändert haben
  let h = ts; for (let i=0;i<arr.length;i++) if (arr[i] === val) h = (h*31+i+7)|0; const c = pathCache[name]; if (c && c.h === h) return c.p;
  const p = h === ts ? null : fieldPath((x,y) => inNest(x,y) && arr[nIdx(x,y)] === val, ts, th, noise); pathCache[name] = {h,p}; return p;
}
const EARTH = {forest:[[163,108,61],[90,53,31]], meadow:[[146,104,62],[80,52,30]], desert:[[196,150,92],[128,84,48]], jungle:[[128,78,48],[66,38,26]], swamp:[[98,88,62],[48,44,34]], volcano:[[104,72,64],[48,30,32]], cave:[[98,84,104],[44,38,56]]};
let earthCv = null, earthKey = '';
function earthLayer(L){   // durchgehende Erde: Schichten, Lehmadern, Kiesel, Felsen
  const {ts,W,H} = L, DPR = L.q || dprNow(), t = G.colonies[0].nest.t, key = [ts,DPR,G.opts.seed,G.opts.mode,G.opts.level,G.biome].join(); if (key === earthKey) return earthCv; earthKey = key;
  const cv2 = document.createElement('canvas'); cv2.width = Math.round(W*DPR); cv2.height = Math.round(H*DPR); const x = cv2.getContext('2d'); x.scale(DPR,DPR);
  const R = mulberry32((G.opts.seed|0)+5), [A,B] = EARTH[G.biome] || EARTH.forest, mix = (k,f=1,a=1) => 'rgba('+A.map((v,i) => Math.max(0,Math.min(255,(v+(B[i]-v)*k)*f|0))).join(',')+','+a+')';
  let g = x.createLinearGradient(0,0,0,H); g.addColorStop(0,mix(0)); g.addColorStop(1,mix(1)); x.fillStyle = g; x.fillRect(0,0,W,H);
  g = x.createLinearGradient(0,0,0,ts*1.5); g.addColorStop(0,'rgba(40,26,14,.6)'); g.addColorStop(1,'rgba(40,26,14,0)'); x.fillStyle = g; x.fillRect(0,0,W,ts*1.5);   // Humus
  const wave = (y,a,p) => { x.beginPath(); x.moveTo(-4,y); for (let q=0;q<=W+ts;q+=ts) x.lineTo(q, y+Math.sin(q/ts*.42+p)*a+Math.sin(q/ts*.17+p*2)*a*1.4); };
  for (let k=0;k<7;k++){ const y = H*(k+.6)/7+R()*ts, th = ts*(.7+R()*1.5), p = R()*6; wave(y,ts*.35,p); x.lineTo(W+ts,y+th); for (let q=W+ts;q>=-ts;q-=ts) x.lineTo(q, y+th+Math.sin(q/ts*.38+p+1)*ts*.4); x.closePath(); x.fillStyle = mix((k+.6)/7, k%2 ? 1.13 : .86, .45); x.fill(); }
  for (let k=0;k<NW*NH*.5;k++){ const px = R()*W, py = R()*H, r = ts*(.3+R()*.8); x.fillStyle = R() < .5 ? 'rgba(255,225,180,.05)' : 'rgba(20,10,4,.07)'; x.beginPath(); x.ellipse(px,py,r*1.5,r*.8,R()*3,0,6.283); x.fill(); }
  for (let k=0;k<NW*NH*7;k++){ x.fillStyle = R() < .55 ? 'rgba(35,20,10,.4)' : 'rgba(240,210,165,.3)'; x.beginPath(); x.arc(R()*W, R()*H, ts*(.018+R()*.04), 0, 6.283); x.fill(); }
  // Lehm: weiche Adern
  [[.3,.22],[.42,.3],[.58,.35]].forEach(([th,a]) => { x.fillStyle = 'rgba(178,92,52,'+a+')'; x.fill(fieldPath((i,j) => inNest(i,j) && t[nIdx(i,j)] === 2, ts, th, 2)); });
  x.save(); x.clip(fieldPath((i,j) => inNest(i,j) && t[nIdx(i,j)] === 2, ts, .5, 2)); x.strokeStyle = 'rgba(110,46,22,.2)'; x.lineWidth = ts*.05; for (let y=0;y<H;y+=ts*.36){ wave(y,ts*.12,y); x.stroke(); } x.restore();
  // Kiesel
  for (let k=0;k<NW*NH*.45;k++){ const px = R()*W, py = R()*H, r = ts*(.05+R()*.09), a = R()*3; x.fillStyle = 'rgba(30,18,10,.5)'; x.beginPath(); x.ellipse(px,py+r*.4,r*1.3,r,a,0,6.283); x.fill(); x.fillStyle = ['#a99a86','#8d7f6e','#c2ab88'][k%3]; x.beginPath(); x.ellipse(px,py,r*1.25,r*.9,a,0,6.283); x.fill(); x.fillStyle = 'rgba(255,250,235,.35)'; x.beginPath(); x.ellipse(px-r*.3,py-r*.3,r*.5,r*.25,a,0,6.283); x.fill(); }
  // Felsen
  const rock = fieldPath((i,j) => inNest(i,j) && t[nIdx(i,j)] === 3, ts, .4, 2.2); x.save(); x.translate(0,ts*.09); x.fillStyle = 'rgba(20,12,6,.5)'; x.fill(rock); x.restore();
  x.fillStyle = '#8b8880'; x.fill(rock); x.save(); x.clip(rock);
  for (let i=0;i<t.length;i++) if (t[i] === 3){ const px = (i%NW+.5)*ts, py = (((i/NW)|0)+.5)*ts; x.fillStyle = 'rgba(60,58,56,.35)'; x.beginPath(); x.ellipse(px+ts*.2,py+ts*.32,ts*.55,ts*.3,.2,0,6.283); x.fill(); x.fillStyle = 'rgba(225,220,205,.3)'; x.beginPath(); x.ellipse(px-ts*.12,py-ts*.22,ts*.36,ts*.17,-.3,0,6.283); x.fill(); x.strokeStyle = 'rgba(45,42,40,.55)'; x.lineWidth = Math.max(1,ts*.035); x.beginPath(); x.moveTo(px-ts*.35,py+R()*ts*.2); x.lineTo(px,py+(R()-.5)*ts*.3); x.lineTo(px+ts*.3,py+R()*ts*.3); x.stroke(); }
  x.restore(); x.strokeStyle = '#2a1b10'; x.lineWidth = Math.max(1.2,ts*.055); x.stroke(rock);
  return earthCv = cv2;
}
function markPaths(L, N, tt){   // markierte Erde: weiche Fläche mit laufender Strichlinie
  [[1,'255,196,77'],[2,'143,200,255']].forEach(([v,col]) => { const p = cachedPath('mk'+v, N.mk, v, L.ts, .46, .6); if (!p) return; ctx.save(); ctx.translate(L.ox,L.oy); ctx.fillStyle = `rgba(${col},.2)`; ctx.fill(p); ctx.setLineDash([L.ts*.22,L.ts*.16]); ctx.lineDashOffset = -tt*8; ctx.strokeStyle = `rgb(${col})`; ctx.lineWidth = 2; ctx.stroke(p); ctx.restore(); });
}
function gridHint(){}
function renderUnderBg(c,S){
  const B = BIOMES[G.biome] || BIOMES.forest, L0 = nestLayout(), rv = !!c.rev, L = rv ? {...L0, ox:L0.fr+12, oy:L0.sky+L0.fr+12} : L0, N = c.nest;
  const VW = rv ? L.W+2*L.fr+24 : vwh().w, VH = rv ? L.H+L.sky+2*L.fr+24 : vwh().h;
  const key = L.ts+'x'+rv+'x'+VW+'x'+VH+'x'+DPR+'x'+S.i+'x'+G.biome+'x'+N.ver+'x'+!!IMG.ground_summer;
  if (key === underKey) return;
  underKey = key;
  const cv2 = document.createElement('canvas'); cv2.width = Math.round(VW*DPR); cv2.height = Math.round(VH*DPR);
  const x = cv2.getContext('2d'); x.scale(DPR,DPR);
  const R = mulberry32(11), {ts, fr, sky, W, H, ox, oy} = L, t = N.t, it = N.it;
  // Raum hinter dem Kasten
  let gr = x.createRadialGradient(VW/2, VH/2, 0, VW/2, VH/2, Math.max(VW,VH)*.7); gr.addColorStop(0,'#2b2119'); gr.addColorStop(1,'#110c08');
  x.fillStyle = gr; if (!rv) x.fillRect(0,0,VW,VH);
  // Holzrahmen mit Schatten
  x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.roundRect(ox-fr+6, oy-sky-fr+8, W+fr*2, H+sky+fr*2, fr*.8); x.fill();
  gr = x.createLinearGradient(0, oy-sky-fr, 0, oy+H+fr); gr.addColorStop(0,'#a8733f'); gr.addColorStop(1,'#6a4222');
  x.fillStyle = gr; x.beginPath(); x.roundRect(ox-fr, oy-sky-fr, W+fr*2, H+sky+fr*2, fr*.8); x.fill();
  x.strokeStyle = 'rgba(60,34,14,.35)'; x.lineWidth = 1;
  for (let k=0;k<26;k++){ const yy = oy-sky-fr+R()*(H+sky+fr*2); x.beginPath(); x.moveTo(ox-fr+2, yy); x.bezierCurveTo(ox, yy+R()*4, ox-fr*.5, yy+6, ox-fr+2, yy+10); x.stroke();
    x.beginPath(); x.moveTo(ox+W+fr-2, yy); x.bezierCurveTo(ox+W, yy+R()*4, ox+W+fr*.5, yy+6, ox+W+fr-2, yy+10); x.stroke(); }
  x.strokeStyle = '#3a2210'; x.lineWidth = 2; x.beginPath(); x.roundRect(ox-fr, oy-sky-fr, W+fr*2, H+sky+fr*2, fr*.8); x.stroke();
  x.fillStyle = '#2a180b'; x.fillRect(ox-2, oy-sky-2, W+4, H+sky+4);
  // Himmel und Oberfläche im Kasten
  const skyC = [['#8fc6e8','#d9eef7'],['#7fbde6','#e8f3d8'],['#d79a5c','#f1d9a4'],['#aab6c2','#e4e9ee']][S.i];
  gr = x.createLinearGradient(0, oy-sky, 0, oy); gr.addColorStop(0, skyC[0]); gr.addColorStop(1, skyC[1]);
  x.fillStyle = gr; x.fillRect(ox, oy-sky, W, sky);
  const cx = NW>>1, mx = ox+(cx+.5)*ts;
  // Durchgehende Erde, darin die Gänge als weiche Höhlen
  x.drawImage(earthLayer(L), ox, oy, W, H);
  x.save(); x.beginPath(); x.rect(ox,oy-1,W,H+1); x.clip(); x.translate(ox,oy);
  const filled = cachedPath('fill', t, 5, ts, .4, 1.5); if (filled){ x.fillStyle = 'rgba(50,30,16,.24)'; x.fill(filled); }   // lockerer Dreck, auch Zugeschüttetes
  const cave = fieldPath((xx,y) => y < 0 ? xx === cx : inNest(xx,y) && t[nIdx(xx,y)] === 0, ts);
  x.lineJoin = 'round'; x.strokeStyle = 'rgba(25,14,7,.3)'; x.lineWidth = ts*.34; x.stroke(cave); x.strokeStyle = 'rgba(232,190,136,.5)'; x.lineWidth = ts*.16; x.stroke(cave);
  gr = x.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#4a3220'); gr.addColorStop(1,'#24170e'); x.fillStyle = gr; x.fill(cave);
  x.save(); x.clip(cave);
  const Rw = mulberry32(77); for (let k=0;k<NW*NH;k++){ x.fillStyle = k%3 ? 'rgba(0,0,0,.2)' : 'rgba(200,150,100,.12)'; x.beginPath(); x.arc(Rw()*W, Rw()*H, ts*(.03+Rw()*.07), 0, 6.283); x.fill(); }
  x.translate(0,ts*.1); [[.7,.16],[.45,.2],[.24,.28]].forEach(([w,al]) => { x.strokeStyle = 'rgba(8,4,2,'+al+')'; x.lineWidth = ts*w; x.stroke(cave); }); x.restore();
  x.strokeStyle = '#1d1008'; x.lineWidth = Math.max(1.4,ts*.07); x.stroke(cave); x.restore();
  // Wurzeln
  x.lineCap = 'round';
  for (let pass=0; pass<2; pass++){
    x.strokeStyle = pass ? '#9a6a3c' : '#2a170a'; x.lineWidth = ts*(pass ? .14 : .24);
    for (let i=0;i<t.length;i++) if (t[i] === 4){
      const a = tileC(L,i), y = (i/NW)|0, xx = i%NW;
      x.beginPath(); x.moveTo(a.x, y === 0 ? oy-2 : a.y-ts*.5); x.quadraticCurveTo(a.x+ts*.25, a.y, a.x, a.y+ts*.5); x.stroke();
    }
  }
  // Fundstücke im Block
  for (let i=0;i<t.length;i++) if (it[i] && t[i]){
    const a = tileC(L,i), s = ts/22;
    if (it[i] === 1){ x.save(); x.translate(a.x,a.y+1); x.rotate(i*1.7);
      x.fillStyle = '#10181f'; x.beginPath(); x.moveTo(-6*s,-3*s); x.quadraticCurveTo(0,-7*s,7*s,-2*s); x.lineTo(4*s,5*s); x.quadraticCurveTo(-2*s,4*s,-6*s,-3*s); x.fill();
      x.strokeStyle = '#6fd0c4'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-3*s,-3*s); x.quadraticCurveTo(1*s,-5*s,5*s,-1.5*s); x.stroke(); x.restore(); }
    else { x.fillStyle = '#efe0b4'; x.strokeStyle = '#4a3418'; x.lineWidth = 1;
      for (let k=0;k<3;k++){ x.beginPath(); x.ellipse(a.x+(k-1)*4*s, a.y+(k%2)*3*s, 3*s, 2*s, k, 0, 6.283); x.fill(); x.stroke(); } }
  }
  // Grasnarbe
  x.strokeStyle = S.i === 3 ? '#e8eef3' : S.i === 2 ? '#a78a3c' : '#5f8f36'; x.lineWidth = 1.6; x.beginPath();
  for (let px=ox; px<ox+W; px+=2+R()*3){ if (Math.abs(px-mx) < ts*.6) continue; x.moveTo(px, oy); x.lineTo(px+(R()-.5)*4, oy-3-R()*ts*.5); }
  x.stroke();
  if (S.i === 3){ x.fillStyle = '#eef3f7'; x.fillRect(ox, oy-3, W, 3); }
  underBg = cv2;
}
function underAnt(x,y,ang,s,col,spKey,type){
  const set = antSprites(col, spKey);
  if (set.photo){
    const fr = set[type || 'worker'][((performance.now()/70)|0 + (x|0)) % set.worker.length], ws = 15*s, k = ws/fr.width;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    ctx.setTransform(DPR*ca*k, DPR*sa*k, -DPR*sa*k, DPR*ca*k, x*DPR, y*DPR);
    ctx.drawImage(fr, -fr.width/2, -fr.height/2); ctx.setTransform(DPR,0,0,DPR,0,0); return;
  }
  const ca = Math.cos(ang), sa = Math.sin(ang);
  ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(x+ca*3*s+1.4*s,y+sa*3*s); ctx.arc(x+ca*3*s,y+sa*3*s,1.4*s,0,6.283);
  ctx.moveTo(x+1.1*s,y); ctx.arc(x,y,1.1*s,0,6.283);
  ctx.moveTo(x-ca*3.4*s+2.2*s,y-sa*3.4*s); ctx.arc(x-ca*3.4*s,y-sa*3.4*s,2.2*s,0,6.283);
  ctx.fill();
}
function renderUnder(){
  const g = G, c = g.colonies[0], S = season(), N = c.nest;
  if (!N) return;
  if (revOn()) camFolgt();
  const L = nestLayout(), {ts, ox, oy, W, H, sky} = L, tt = performance.now()/1000;
  ctx.setTransform(DPR,0,0,DPR,0,0);
  if (c.rev){ artTick(); renderNest(c,L,S,tt); return revRender(c,L,tt); }
  renderUnderBg(c,S); ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.drawImage(underBg,0,0,VW,VH);
  markPaths(L,N,tt); gridHint(L);
  if (N.cur >= 0){   // Grabstelle: der Block wird von der offenen Seite her abgetragen
    const a = tileC(L,N.cur), p = Math.min(1, N.cp/TILE_WORK[N.t[N.cur]]);
    const xi0 = N.cur%NW, yi0 = (N.cur/NW)|0, nb0 = [[-1,0],[1,0],[0,-1],[0,1]].find(([dx,dy]) => tileFree(c,xi0+dx,yi0+dy)) || [0,-1];
    const bx = a.x-ts/2, by = a.y-ts/2, e = ts*p;
    ctx.fillStyle = '#24170e';
    ctx.beginPath(); ctx.arc(a.x+nb0[0]*ts*.5*(1-p), a.y+nb0[1]*ts*.5*(1-p), ts*(.2+.32*p), 0, 6.283); ctx.fill();
    const nb = nb0;
    const dn = Math.max(1, Math.min(3, 1+(c.n.digger>0)+(c.n.worker>8)));
    for (let k=0;k<dn;k++){
      const bx = a.x+nb[0]*ts*.62+(k-1)*nb[1]*ts*.3, by = a.y+nb[1]*ts*.62+(k-1)*nb[0]*ts*.3, wob = Math.sin(tt*12+k*2)*1.2;
      underAnt(bx+wob, by, Math.atan2(-nb[1],-nb[0]), ts/16, c.color, c.spKey, c.n.digger && k === 0 ? 'digger' : 'worker');
      ctx.fillStyle = 'rgba(140,104,66,.9)'; for (let q=0;q<2;q++){ const t2 = (tt*2.2+k*.37+q*.5)%1; ctx.beginPath(); ctx.arc(bx+nb[0]*ts*.6*t2+(q-.5)*4, by-ts*.6*t2*(1-t2)*4, 1.4, 0, 6.283); ctx.fill(); }
    }
  }
  // Kammern
  c.chambers.forEach((ch,i) => { if (!ch || ch.gx === undefined) return; const r = ROOM[ch.type];
    drawChamber({rx:r.w*ts/2-2, ry:r.h*ts/2-2, ts}, {x:ox+(ch.gx+r.w/2)*ts, y:oy+(ch.gy+r.h/2)*ts}, ch, c, i, tt); });
  nestLife(c, L, tt);
  if ((buildSel || moveSel >= 0) && hoverT){   // Vorschau: grün = passt, rot = kein Platz
    const type = buildSel || c.chambers[moveSel].type, r = ROOM[type], p = placeAt(c,type,hoverT.x,hoverT.y);
    const ok = spotOk(c,type,p.gx,p.gy, moveSel) && (moveSel >= 0 || canBuild(c,type));
    ctx.fillStyle = ok ? 'rgba(90,200,110,.35)' : 'rgba(230,80,60,.35)'; ctx.strokeStyle = ok ? '#5fd07a' : '#e8553f'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(ox+p.gx*ts+1, oy+p.gy*ts+1, r.w*ts-2, r.h*ts-2, 6); ctx.fill(); ctx.stroke();
    ctx.font = '700 12px "Fredoka", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
    ctx.fillText(ok ? (BT_N[type] || 'Königin') : '✕', ox+(p.gx+r.w/2)*ts, oy+(p.gy+r.h/2)*ts);
  }
  // Glasscheibe
  ctx.save(); ctx.beginPath(); ctx.rect(ox, oy-sky, W, H+sky); ctx.clip();
  const gl = ctx.createLinearGradient(ox, oy-sky, ox+W*.6, oy+H); gl.addColorStop(0,'rgba(255,255,255,.10)'); gl.addColorStop(.25,'rgba(255,255,255,0)'); gl.addColorStop(.55,'rgba(255,255,255,0)'); gl.addColorStop(.62,'rgba(255,255,255,.07)'); gl.addColorStop(.7,'rgba(255,255,255,0)');
  ctx.fillStyle = gl; ctx.fillRect(ox, oy-sky, W, H+sky); ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1; ctx.strokeRect(ox+.5, oy-sky+.5, W-1, H+sky-1);
  if (VW < 760){ tutDraw(L); return; }
  const fmt = v => v.toFixed(2).replace('.',','), marked = N.mk.reduce((s,v) => s+v, 0);
  const lines = [
    ['Volk', c.ants.length+' / '+capOf(c)],
    ['Lager', Math.floor(c.food)+' / '+storeCap(c)],
    ['Erde', Math.floor(c.mat.soil)],
    ['Chitin', Math.floor(c.mat.chit)],
    ['Markiert', marked ? marked+' Felder' : 'nichts'],
    ['Grabtempo', fmt(digRate(c))+' /s'],
    ['Kammerbau', c.digSlot >= 0 ? CHAMBERS[c.chambers[c.digSlot].type].n+' '+Math.floor(c.chambers[c.digSlot].prog/(c.chambers[c.digSlot].upg ? upgWork(c.chambers[c.digSlot]) : CHAMBERS[c.chambers[c.digSlot].type].work)*100)+' %' : 'frei'],
    ['Ammen · Gräberinnen · Honig', c.n.nurse+' · '+c.n.digger+' · '+c.n.honey],
  ];
  if (chCount(c,'fungus')) lines.push(['Pilzgärten', '+'+fmt(chCount(c,'fungus')*.35*M(c,'fungus'))+' /s']);
  if (S.winter) lines.push(['Winterbedarf', '−'+fmt(c.ants.length*.015*M(c,'winter'))+' /s']);
  const pw = 270, ph = 14+lines.length*19, px = VW-pw-12, py = 12;
  ctx.fillStyle = 'rgba(30,22,15,.92)'; ctx.strokeStyle = '#4b3a28'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(px,py,pw,ph,10); ctx.fill(); ctx.stroke();
  ctx.textBaseline = 'middle';
  lines.forEach((l,k) => {
    ctx.font = '500 13px "Fredoka", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#b5a187';
    ctx.fillText(l[0], px+10, py+16+k*19);
    ctx.font = '700 13px "Fredoka", system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = l[0] === 'Chitin' ? '#8fe0d4' : l[0] === 'Erde' ? '#d9b48a' : '#f3e7d3';
    ctx.fillText(String(l[1]), px+pw-10, py+16+k*19);
  });
  tutDraw(L, {x:px, y:py+ph+10, w:pw});
}
// Wegekarten durch die Gänge (Breitensuche ab Zielfeldern), je Grabstand zwischengespeichert
function distMap(c, key, seeds){
  const N = c.nest, k = key+'|'+N.ver;
  if (distCache[key] && distCache[key].k === k) return distCache[key].d;
  const d = new Int16Array(N.t.length).fill(-1), q = [];
  for (const s of seeds) if (N.t[s] === 0){ d[s] = 0; q.push(s); }
  for (let h=0; h<q.length; h++){ const i = q[h], x = i%NW, y = (i/NW)|0;
    for (const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){ if (!inNest(x+dx,y+dy)) continue; const j = nIdx(x+dx,y+dy); if (N.t[j] === 0 && d[j] < 0){ d[j] = d[i]+1; q.push(j); } } }
  distCache[key] = {k, d}; return d;
}
function roomTiles(c,type){ const out = []; for (const ch of c.chambers) if (ch && ch.done && ch.type === type && ch.gx !== undefined){ const r = ROOM[type]; for (let y=ch.gy;y<ch.gy+r.h;y++) for (let x=ch.gx;x<ch.gx+r.w;x++) out.push(nIdx(x,y)); } return out; }
const ENT = () => nIdx(NW>>1, 0);
function spawnCarrier(c, from, dest, carry){ if (carriers.length < 40 && from >= 0) carriers.push({a:from, b:from, t:1, v:1.6+rnd()*.8, dest, carry, up:0}); }
function nestLife(c, L, tt){
  const N = c.nest, {ts, ox, oy} = L, run = speed > 0 && !modal, dts = run ? speed/60 : 0;
  // Ereignisse aus der Simulation: ausgegrabene Felder → Erde nach oben tragen
  N.ev = N.ev || []; while (N.ev.length){ const i = N.ev.shift(); spawnCarrier(c, i, 'ent', 'soil'); }
  // Futter nach unten, Eier von der Königin in die Brutkammer
  c.uiT = (c.uiT || 0) + dts;
  if (c.uiT > 1.4){ c.uiT = 0;
    if (c.st.gathered > (c.uiG || 0)+3 && roomTiles(c,'store').length){ c.uiG = c.st.gathered; spawnCarrier(c, ENT(), 'store', 'food'); }
    const qt = roomTiles(c,'queen'); if (qt.length && roomTiles(c,'brood').length && rnd() < .5) spawnCarrier(c, qt[(rnd()*qt.length)|0], 'brood', 'egg');
  }
  const maps = {ent:distMap(c,'ent',[ENT()]), store:distMap(c,'store',roomTiles(c,'store')), brood:distMap(c,'brood',roomTiles(c,'brood'))};
  // Erdhügel wächst mit jedem ausgegrabenen Feld
  const mx = ox+((NW>>1)+.5)*ts, mh = ts*(.7+Math.min(2.2, Math.sqrt(N.dug)*.16)), mw = ts*(2+Math.min(3.5, Math.sqrt(N.dug)*.28));
  const hg = ctx.createLinearGradient(0,oy-mh,0,oy); hg.addColorStop(0,'#8c6440'); hg.addColorStop(1,'#5e3f24');
  ctx.fillStyle = '#2a180b'; ctx.beginPath(); ctx.ellipse(mx, oy, mw+1.5, mh+1.5, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(mx, oy, mw, mh, 0, Math.PI, 0); ctx.fill();
  const Rm = mulberry32(5); ctx.fillStyle = 'rgba(40,24,12,.55)';
  for (let k=0;k<Math.min(160, 20+N.dug*2);k++){ const a = Math.PI+Rm()*Math.PI, r = Math.sqrt(Rm()); ctx.beginPath(); ctx.arc(mx+Math.cos(a)*mw*r*.95, oy+Math.sin(a)*mh*r*.95, 1+Rm()*1.2, 0, 6.283); ctx.fill(); }
  ctx.fillStyle = '#120b06'; ctx.beginPath(); ctx.ellipse(mx, oy-1, ts*.42, ts*.2, 0, 0, 6.283); ctx.fill();
  // Träger: folgen der Wegekarte zum Ziel
  for (const u of carriers){
    const d = maps[u.dest];
    if (u.up){ u.up += dts*1.2; const k = Math.min(1,u.up), sx = mx+(u.side||1)*k*mw*.6, sy = oy-ts*.3-Math.sin(k*Math.PI)*mh*.6;
      underAnt(sx, sy, u.side > 0 ? 0 : Math.PI, ts/13, c.color, c.spKey);
      if (k >= 1) u.done = true; continue; }
    if (run) u.t += u.v*dts*1.4;
    if (u.t >= 1){
      if (!d || d[u.b] < 0){ u.done = true; continue; }
      if (d[u.b] === 0){ if (u.dest === 'ent'){ u.up = .001; u.side = rnd() < .5 ? -1 : 1; continue; } u.done = true; continue; }
      const x = u.b%NW, y = (u.b/NW)|0, nx = [];
      for (const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]) if (inNest(x+dx,y+dy) && d[nIdx(x+dx,y+dy)] === d[u.b]-1) nx.push(nIdx(x+dx,y+dy));
      if (!nx.length){ u.done = true; continue; }
      u.a = u.b; u.b = nx[(rnd()*nx.length)|0]; u.t = 0;
    }
    const p = tileC(L,u.a), q = tileC(L,u.b), k = Math.min(1,u.t), px = p.x+(q.x-p.x)*k, py = p.y+(q.y-p.y)*k+ts*.12, ang = u.a === u.b ? -Math.PI/2 : Math.atan2(q.y-p.y, q.x-p.x);
    underAnt(px, py, ang, ts/13, c.color, c.spKey);
    const hx = px+Math.cos(ang)*ts*.42, hy = py+Math.sin(ang)*ts*.42;
    ctx.fillStyle = u.carry === 'soil' ? '#8a6440' : u.carry === 'egg' ? '#f6f1e6' : '#efa63c'; ctx.strokeStyle = '#1a0f07'; ctx.lineWidth = 1;
    ctx.beginPath(); if (u.carry === 'egg') ctx.ellipse(hx,hy,ts*.17,ts*.11,ang,0,6.283); else ctx.arc(hx,hy,ts*.14,0,6.283); ctx.fill(); ctx.stroke();
  }
  carriers = carriers.filter(u => !u.done);
  // ein paar Ameisen streifen durch die Gänge
  const freeT = []; for (let i=0;i<N.t.length;i++) if (!N.t[i]) freeT.push(i);
  const want = Math.min(18, Math.ceil(c.ants.length/5));
  while (underAnts.length < want){ const s = freeT[(rnd()*freeT.length)|0]; underAnts.push({a:s, b:s, t:1, v:1.2+rnd()*1.4}); }
  underAnts.length = want;
  for (const u of underAnts){
    if (N.t[u.a] || N.t[u.b]){ u.a = u.b = freeT[(rnd()*freeT.length)|0]; u.t = 1; }
    if (run) u.t += u.v*dts;
    if (u.t >= 1){ const xi = u.b%NW, yi = (u.b/NW)|0, opts = [];
      for (const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]) if (tileFree(c,xi+dx,yi+dy) && nIdx(xi+dx,yi+dy) !== u.a) opts.push(nIdx(xi+dx,yi+dy));
      u.a = u.b; u.b = opts.length ? opts[(rnd()*opts.length)|0] : u.a; u.t = 0; }
    const p = tileC(L,u.a), q = tileC(L,u.b), k = Math.min(1,u.t);
    underAnt(p.x+(q.x-p.x)*k, p.y+(q.y-p.y)*k+ts*.12, u.a === u.b ? 0 : Math.atan2(q.y-p.y, q.x-p.x), ts/13, c.color, c.spKey);
  }
}
// Erste Schritte (wie beim Start einer neuen Kolonie)
const TUT = [
  {t:'Deine Königin sitzt in ihrer winzigen Brutkammer. Tippe Erdblöcke an oder ziehe darüber – deine Arbeiterinnen bauen sie Block für Block ab.', done:c => c.nest.dug >= 6},
  {t:'Gut! Wähle unten bei „Bauen“ das Futterlager und tippe auf eine freie Fläche (2 × 2). Grün heißt: passt.', done:c => c.chambers.some(ch => ch && ch.type === 'store')},
  {t:'Tippe unten auf „Oberfläche“ und lege mit „Spur“ eine Duftspur vom Hügel zum Futter.', done:() => view === 'surface'},
];
function tutCheck(){
  const g = G; if (!g || g.demo || g.tut == null) return;
  const c = g.colonies[0];
  while (g.tut < TUT.length && TUT[g.tut].done(c)) g.tut++;
  if (g.tut >= TUT.length){ g.tut = null; toast('Erste Schritte geschafft. Grabe weiter, baue Kammern und sammle Chitin zum Aufrüsten.','good'); }
}
function tutDraw(L, at){
  const g = G; if (g.tut == null) return;
  const w = at ? at.w : Math.min(VW-20, 560), x = at ? at.x : (VW-w)/2;
  let y = at ? at.y : L.oy+L.H+L.fr+8;
  ctx.font = '600 13.5px "Fredoka", system-ui, sans-serif'; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
  const words = TUT[g.tut].t.split(' '), lines = []; let cur = '';
  for (const wd of words){ const tst = cur ? cur+' '+wd : wd; if (ctx.measureText(tst).width > w-24 && cur){ lines.push(cur); cur = wd; } else cur = tst; }
  lines.push(cur);
  const h = 30+lines.length*18;
  if (!at && y+h > VH-6) y = 8;
  ctx.fillStyle = 'rgba(28,20,12,.93)'; ctx.strokeStyle = '#efa63c'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(Math.max(10,x), y, w, h, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#efa63c'; ctx.font = '700 11px "Fredoka", system-ui, sans-serif'; ctx.fillText('ERSTE SCHRITTE '+(g.tut+1)+' / '+TUT.length, Math.max(10,x)+12, y+8);
  ctx.fillStyle = '#f3e7d3'; ctx.font = '600 13.5px "Fredoka", system-ui, sans-serif';
  lines.forEach((l,k) => ctx.fillText(l, Math.max(10,x)+12, y+24+k*18));
}
function drawChamber(L,p,ch,c,i,tt){
  const {rx,ry} = L, def = CHAMBERS[ch.type];
  const prog = ch.done ? 1 : Math.min(1, ch.prog/def.work);
  ctx.save(); ctx.beginPath(); ctx.roundRect(p.x-rx,p.y-ry,rx*2,ry*2,Math.min(rx,ry)*.7); ctx.clip();
  if (!ch.done){ ctx.fillStyle = 'rgba(239,166,60,.22)'; ctx.fillRect(p.x-rx,p.y+ry-ry*2*prog,rx*2,ry*2*prog); }
  if (ch.done){
    const R = mulberry32(i*31+7), s = rx/52;
    const lg = ctx.createRadialGradient(p.x,p.y-ry*.3,0,p.x,p.y,rx*1.2); lg.addColorStop(0,'rgba(255,196,120,.22)'); lg.addColorStop(1,'rgba(255,196,120,0)'); ctx.fillStyle = lg; ctx.fillRect(p.x-rx,p.y-ry,rx*2,ry*2);
    if (ch.type === 'queen'){
      const eggs = Math.min(14, 4+c.queue.length*2);
      for (let k=0;k<eggs;k++){ ctx.fillStyle = '#f4efe4'; ctx.beginPath(); ctx.ellipse(p.x+rx*.4+(R()-.5)*rx*.4, p.y+ry*.45+(R()-.5)*ry*.3, 2.6*s, 1.8*s, R()*3, 0, 6.283); ctx.fill(); }
      // Königin: große Ameise (Sprite), leicht atmend
      const set = antSprites(c.color, c.spKey);
      if (set.photo){
        const fr = set.soldier[0], ws = 66*s*(1+.02*Math.sin(tt*2)), k = ws/fr.width, qc = (c.qn || QUEENS.fertile).c;
        const qg = ctx.createRadialGradient(p.x-rx*.12, p.y+ry*.12, 0, p.x-rx*.12, p.y+ry*.12, 40*s); qg.addColorStop(0, qc+'88'); qg.addColorStop(1, qc+'00');
        ctx.fillStyle = qg; ctx.fillRect(p.x-rx*.12-40*s, p.y+ry*.12-40*s, 80*s, 80*s);
        ctx.save(); ctx.translate(p.x-rx*.12, p.y+ry*.12); ctx.scale(k*1.25, k); ctx.drawImage(fr, -fr.width/2, -fr.height/2); ctx.restore();
      } else {
        ctx.fillStyle = c.color; ctx.beginPath(); ctx.ellipse(p.x-rx*.22, p.y+ry*.15, 15*s, 8*s, 0, 0, 6.283); ctx.fill();
      }
    } else if (ch.type === 'brood'){
      const n = Math.min(14, 6+c.queue.length*2);
      for (let k=0;k<n;k++){
        const px = p.x-rx*.6+(k%7)*rx*.2, py = p.y+ry*.05+Math.floor(k/7)*ry*.38;
        ctx.fillStyle = k%3 === 0 ? '#d9c39a' : '#f2eadb';
        ctx.beginPath(); ctx.ellipse(px, py, 4.5*s, 2.8*s, .5+Math.sin(tt*2+k)*.15, 0, 6.283); ctx.fill();
      }
      const nn = Math.min(4, c.n.nurse);   // Ammen kümmern sich um die Brut
      for (let k=0;k<nn;k++){ const ph = tt*.6+k*1.7; underAnt(p.x+Math.cos(ph)*rx*.55, p.y-ry*.25+Math.sin(ph*1.3)*ry*.15, ph+Math.PI/2, 1.6*s+.5, c.color, c.spKey, 'nurse'); }
    } else if (ch.type === 'store'){
      const fill = Math.min(1, c.food/storeCap(c)), n = Math.round(fill*40);
      const cols = ['#efa63c','#f4efe4','#c2304a','#d8a86a','#b6d86a'];
      for (let k=0;k<n;k++){
        const px = p.x+(R()-.5)*rx*1.5*(1-k/60), py = p.y+ry*.55-(k/40)*ry*.8*R();
        ctx.fillStyle = cols[k%5]; ctx.beginPath(); ctx.arc(px,py,3*s,0,6.283); ctx.fill();
      }
      const hn = Math.min(6, c.n.honey);   // Honigtöpfe hängen an der Decke
      for (let k=0;k<hn;k++) underAnt(p.x-rx*.6+k*rx*.24, p.y-ry*.45, Math.PI/2+Math.sin(tt*.8+k)*.08, 2.1*s+.5, c.color, c.spKey, 'honey');
    } else if (ch.type === 'fungus'){
      for (let k=0;k<18;k++){
        const px = p.x+(R()-.5)*rx*1.4, py = p.y+ry*.2+(R()-.3)*ry*.6, r = (4+R()*5)*s*(1+Math.sin(tt*1.5+k)*.05);
        ctx.fillStyle = k%4 === 0 ? '#7fae4a' : '#d6d0c2'; ctx.beginPath(); ctx.arc(px,py,r,0,6.283); ctx.fill();
      }
    } else if (ch.type === 'guard'){
      for (let k=0;k<3;k++) underAnt(p.x-rx*.45+k*rx*.45, p.y+ry*.2, -Math.PI/2+Math.sin(tt+k)*.2, 2.4*s+.6, c.color, c.spKey);
    }
  }
  ctx.restore();
  const nm = L.ts < 30 ? ({queen:'Königin', brood:'Brut', store:'Futter', fungus:'Pilze', guard:'Wache'})[ch.type] : def.n;
  const lv = chLvl(ch), label = !ch.done ? nm+' · '+Math.floor(prog*100)+' %' : ch.upg ? nm+' → St. '+(lv+1)+' · '+Math.floor(Math.min(1,ch.prog/upgWork(ch))*100)+' %' : nm;
  if (ch.done){   // Stufen-Sterne über der Kammer
    const n = lv, w = 9, x0 = p.x-(n-1)*w/2;
    for (let k=0;k<n;k++){ const sx = x0+k*w, sy = p.y-ry+6; ctx.fillStyle = '#2a1a0a'; star(sx,sy+1.2,4.6); ctx.fillStyle = lv >= 5 ? '#ffe27a' : lv >= 3 ? '#f2b84b' : '#d9a24a'; star(sx,sy,4); }
  }
  if (L.ts < 34 && ch.done && !ch.upg) return;
  ctx.font = '700 '+(L.ts < 18 ? 10 : 11.5)+'px "Fredoka", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,12,6,.85)'; ctx.strokeText(label, p.x, p.y+ry-2);
  ctx.fillStyle = ch.done ? '#f3e7d3' : '#efa63c'; ctx.fillText(label, p.x, p.y+ry-2);
}
let buildSel = null, moveSel = -1, hoverT = null;
function setBuild(t){ buildSel = buildSel === t ? null : t; moveSel = -1; renderBuildBar(); }
function underTap(sx,sy){
  const c = G.colonies[0], p = nestPick(sx,sy); if (!p) return;
  hoverT = p;
  if (moveSel >= 0){ if (moveRoom(c,moveSel,p.x,p.y)){ toast(CHAMBERS[c.chambers[moveSel].type].n+' versetzt.','good'); moveSel = -1; renderBuildBar(); } else toast('Hier ist kein Platz – das Bauteil braucht frei gegrabene Fläche.'); return; }
  if (buildSel){
    const t = buildSel, pp = placeAt(c,t,p.x,p.y);
    if (!spotOk(c,t,pp.gx,pp.gy)){ toast('Kein Platz: '+CHAMBERS[t].n+' braucht '+ROOM[t].w+' × '+ROOM[t].h+' freie Felder.'); return; }
    if (c.digSlot >= 0){ toast('Es wird schon gebaut – warte, bis es fertig ist.'); return; }
    if (!canBuild(c,t)){ toast(c.food < chamberCost(c,t) ? 'Zu wenig Futter.' : 'Zu wenig Erde – grabe weitere Blöcke ab.'); return; }
    buildRoom(c,t,p.x,p.y,true); toast(CHAMBERS[t].n+' wird gebaut.','good'); sfx('thud',.25); buildSel = null; renderBuildBar(); tutCheck(); return;
  }
  const r = roomAt(c,p.x,p.y);
  if (r >= 0){ openChamber(r); return; }
  const v = c.nest.t[nIdx(p.x,p.y)];
  if (v === 0) toast('Wähle unten ein Bauteil und tippe dann auf die freie Fläche.');
  else if (v === 3) toast('Stein lässt sich nicht abbauen.');
}
const BT_N = {brood:'Brutplatz', store:'Futterlager', fungus:'Pilzgarten', guard:'Wache', honey:'Honig'};
function renderBuildBar(){
  const el = $('buildG'); if (!el || !G || G.demo) return; const c = G.colonies[0]; if (!c.nest || c.rev) return;
  const html = '<span class="glabel">Bauen</span>'+BUILDABLE.map(t => `<button class="brood bt" data-bt="${t}" aria-pressed="${buildSel === t}" ${canBuild(c,t)?'':'data-poor'}><b>${BT_N[t]}</b><small>${chamberCost(c,t)} F · ${roomSoil(c,t)} E · ${ROOM[t].w}×${ROOM[t].h}</small></button>`).join('')
    + (moveSel >= 0 ? '<button class="brood" data-bt="cancel"><b>Versetzen abbrechen</b><small>Ziel antippen</small></button>' : '');
  if (el.innerHTML !== html) el.innerHTML = html;
}

// ---------- HUD ----------
function star(x,y,r){ ctx.beginPath(); for (let k=0;k<10;k++){ const a = -Math.PI/2+k*Math.PI/5, rr = k%2 ? r*.45 : r; ctx.lineTo(x+Math.cos(a)*rr, y+Math.sin(a)*rr); } ctx.closePath(); ctx.fill(); }

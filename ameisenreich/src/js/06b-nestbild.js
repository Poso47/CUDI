// ---------- Neues Nest: ein Umriss, Sandboden, Biome je Revier, die weich ineinander und in die Erde übergehen ----------
// Alles wird einmal in ein Bild mit fester Auflösung gemalt (NB Pixel je Block) und beim Zoomen nur skaliert. Ohne ctx.filter (Safari).
const NB = 56, NQ = 8, NO = 2;   // Pixel je Block, Rasterpunkte je Block für die Übergänge, Himmel in Blöcken
let LIB = null;
function biom(){ if (LIB === null){ try { LIB = biomLib(Object.assign({}, SPECIES)); } catch(e){ LIB = false; DBG.errors.push({t:0, msg:'Biome: '+e.message}); } } return LIB; }   // fällt eine Zeichnung aus, läuft das Spiel mit schlichten Räumen weiter
const mkCv = (w,h) => { const c = document.createElement('canvas'); c.width = Math.max(1,Math.round(w)); c.height = Math.max(1,Math.round(h)); return [c,c.getContext('2d')]; };
const oval = (x,a,b,r,q,t,f,s) => { x.beginPath(); x.ellipse(a,b,Math.max(.1,r),Math.max(.1,q),t,0,6.283); if (f){ x.fillStyle = f; x.fill(); } if (s){ x.strokeStyle = s; x.stroke(); } };

// ---------- Tiere im Nest: Bewegungen aus 05i-tierwerk.js ----------
const ART_K = 520/440;   // Bildbreite im Verhältnis zur Körperlänge
const KLEN = {klein:.52, mittel:.74, 'groß':1.04, riesig:1.62}, antLen = sp => NATUR[sp] && NATUR[sp].gr ? KLEN[NATUR[sp].gr] : .56+.16*(SPECIES[sp].sz || 1);   // Körperlänge in Blöcken
function nestAnt(sp,st,x,y,an,len,akt = 'lauf',ph = 0){
  if (!(twAn(sp) && twZeig(sp,st,akt,ph,x,y,an,len*ART_K))) underAnt(x,y,an,len/15*1.15,SPECIES[sp].col,sp,TASKS[NATUR[sp].auf[0]].type);
}

// ---------- Rohstoffe: ein Aussehen je Sorte ----------
function fluegel(x,a,b,r,c,hell){   // Chitin: Deckflügel eines Käfers
  const f = () => { x.beginPath(); x.moveTo(-r,r*.15); x.bezierCurveTo(-r*.95,-r*.8,r*.45,-r*.9,r*1.08,r*.32); x.bezierCurveTo(r*.4,r*.56,-r*.5,r*.56,-r,r*.15); };
  x.save(); x.translate(a,b); x.lineJoin = x.lineCap = 'round'; f(); if (hell){ x.strokeStyle = hell; x.lineWidth = r*.52; x.stroke(); } x.fillStyle = c; x.fill(); x.strokeStyle = '#33170b'; x.lineWidth = r*.2; x.stroke(); f(); x.save(); x.clip();
  x.strokeStyle = 'rgba(40,14,4,.4)'; x.lineWidth = r*.1; for (const k of [.05,.32]){ x.beginPath(); x.moveTo(-r*.9,r*k); x.quadraticCurveTo(0,-r*(.45-k),r,r*(.25+k*.2)); x.stroke(); } x.restore();
  x.fillStyle = 'rgba(255,248,230,.6)'; x.beginPath(); x.ellipse(-r*.28,-r*.36,r*.34,r*.09,-.2,0,6.283); x.fill(); x.restore(); }
const SORTE = {
  soil(x,a,b,r){ x.lineWidth = Math.max(1,r*.2); oval(x,a,b,r,r*.9,0,'#8a5a33','#38200f'); },
  egg(x,a,b,r){ x.lineWidth = Math.max(1,r*.16); oval(x,a,b,r*1.2,r*.85,.4,'#fffaf0','#6b5030'); },
  chit(x,a,b,r){ fluegel(x,a,b,r,'#a9612f'); }, chit1(x,a,b,r){ fluegel(x,a,b,r,'#8a4a26'); }, chit2(x,a,b,r){ fluegel(x,a,b,r,'#6d3519'); },
  chitE(x,a,b,r){ fluegel(x,a,b,r*.86,'#a9612f','#f0c890'); }   // in der Erde: heller Rand, damit man es findet
};
// Futter: jede Fundart gibt einen einfarbigen Klumpen, im Lager verschmelzen sie zu einer Schicht
const KLUMP = {sugar:'#efdcb4', crumb:'#b5804c', berry:'#9a6478', leaf:'#dfb553', aphid:'#a7b160', cake:'#c9694c', carcass:'#c58d7a', fruit:'#d98f4e'};
function klumpen(L,r){ for (const [k,x,y,s] of L) kwLeg(ctx,'klump',k === 'leaf' ? GOLD[s%4] : KLUMP[k] || KLUMP.crumb,s%3,x,y,r); }
const MIX0 = {leaf:3, crumb:2, sugar:1};
function mixArt(R,n){ const m = R.mix || MIX0, l = Object.keys(m).sort((a,b) => m[b]-m[a] || (a < b ? -1 : 1)), v = (n*.618034+.13)%1; return l[v < .62 || l.length < 2 ? 0 : v < .87 || l.length < 3 ? 1 : 2] || 'crumb'; }   // eine Hauptfarbe und höchstens zwei Nebenfarben, kein Regenbogen
const mixTop = R => { const m = R.mix || MIX0; return Object.keys(m).filter(k => k !== 'leaf').sort((a,b) => m[b]-m[a] || (a < b ? -1 : 1)); };
const GOLD = ['#e2a93c','#eec05a','#d8953a','#f0d084'];
function schicht(x,x0,x1,yb,h,l,r,ts,R){   // Futter als Schüttung: einzelne Klumpen liegen auf dem Boden. l und r: Seite läuft frei aus, sonst lehnt sie an der Wand
  const w = x1-x0, a0 = l ? x0 : x0-ts*.12, a1 = r ? x1 : x1+ts*.12, T = mixTop(R), g = Math.min(ts*.135,Math.max(ts*.075,h*.5)), n = Math.ceil((a1-a0)/g), m = Math.ceil(h/g)+1;
  const top = a => { const e = Math.min(ts*.7,w*.42), u = l ? Math.min(1,(a-x0)/e) : 1, v = r ? Math.min(1,(x1-a)/e) : 1; return h*Math.sqrt(Math.max(0,u))*Math.sqrt(Math.max(0,v))*(.94+.1*Math.sin(a/ts*2.6+1)); };
  x.fillStyle = '#7a4418'; x.beginPath(); x.moveTo(a0+g*.4,yb); for (let i=0;i<=n;i++){ const a = Math.min(a1-g*.4,a0+i*g); x.lineTo(a,yb-Math.max(0,top(a)-g*.75)); } x.lineTo(a1-g*.4,yb); x.fill();
  for (let j=m;j>=0;j--) for (let i=0;i<n;i++){ const h1 = hash2(i,j,3), h2 = hash2(i,j,7), v = hash2(i,j,11), a = a0+(i+.5+(h1-.5)*.8+(j&1 ? .25 : -.25))*g, b = (j+(h2-.5)*.6)*g*.86; if (b > top(a)-g*.45 && j) continue; const q = g*(.56+.34*h2);
    kwLeg(x,'klump',v < .72 || !T.length ? GOLD[v*97%4|0] : KLUMP[v < .91 || !T[1] ? T[0] : T[1]],(i*7+j*3)%3,a,yb-b-q*.35,q); } }
const LAG = {key:'', cv:null, v:null, of:null};
function lagerBild(c,l,voll,chP,eng){   // die Kammer füllt sich: an die Wände angepasst, neu gemalt nur wenn sich die Höhe sichtbar ändert
  const R = c.rev, N = c.nest; if (LAG.of !== c){ LAG.of = c; LAG.v = voll; } LAG.v += (voll-LAG.v)*.08; if (Math.abs(voll-LAG.v) < .004) LAG.v = voll;
  const q = LAG.v > 0 ? Math.max(1,Math.round(LAG.v*48)) : 0, key = [NEST.key,q,chP,eng ? 1 : 0,mixTop(R).slice(0,2)].join('|'), X = l.map(i => i%NW), Y = l.map(i => (i/NW)|0), bx = Math.min(...X), by = Math.min(...Y), W = Math.max(...X)+1-bx, H = Math.max(...Y)+1-by;
  if (key !== LAG.key || !LAG.cv){ LAG.key = key; if (!LAG.cv) LAG.cv = mkCv(8,8)[0]; const v = LAG.cv; v.width = W*NB; v.height = H*NB; const x = v.getContext('2d'), S = new Set(l), bo = amBoden(c,l).slice().sort((a,b) => a-b), offen = i => N.t[i] === 0; if (q && NEST.p){ x.save(); x.translate(-bx*NB,-by*NB); x.clip(NEST.p);
      for (let k=0;k<bo.length;k++){ const a = bo[k]; let e = a; while (bo[k+1] === e+1 && (e+1)%NW) { k++; e++; } let hh = 9; for (let i=a;i<=e;i++){ let n = 0; while (S.has(i-n*NW)) n++; hh = Math.min(hh,n); }
        let x0 = (a%NW)*NB, li = offen(a-1); if (a === chP){ if (a === e) continue; x0 += NB*.86; li = true; } else if (eng){ x0 += NB*.42; li = true; } schicht(x,x0,((e%NW)+1)*NB,((a/NW|0)+1)*NB-NB*.02,Math.max(NB*.12,(hh*NB-NB*.48)*q/48),li,offen(e+1),NB,R); }
      x.restore(); } }
  return {cv:LAG.cv, bx, by, W, H}; }
function fluegelH(x,y,n,r){ let k = 0; for (const [m,dy] of [[3,0],[2,1],[1,2]]) for (let i=0;i<m && k<n;i++,k++) sorte(['chit1','chit2','chit'][k%3],x+(i-(m-1)/2)*r*1.5,y-r*.52-dy*r*.8,r); }   // Chitin: flacher Stapel Deckflügel
const SORTB = {};
function sorte(k,x,y,r){ let c = SORTB[k]; if (!c){ const [q,z] = mkCv(64,64); SORTE[k](z,32,32,24); c = SORTB[k] = q; } const w = r*64/24; ctx.drawImage(c,x-w/2,y-w/2,w,w); }

// ---------- Rechnen auf dem groben Raster ----------
function weich(A,w,h,r){ for (let n=0;n<3;n++){ const B = new Float32Array(A.length), d = 2*r+1;
  for (let y=0;y<h;y++){ let s = 0; for (let x=-r;x<=r;x++) s += A[y*w+Math.max(0,Math.min(w-1,x))]; for (let x=0;x<w;x++){ B[y*w+x] = s/d; s += A[y*w+Math.min(w-1,x+r+1)]-A[y*w+Math.max(0,x-r)]; } }
  for (let x=0;x<w;x++){ let s = 0; for (let y=-r;y<=r;y++) s += B[Math.max(0,Math.min(h-1,y))*w+x]; for (let y=0;y<h;y++){ A[y*w+x] = s/d; s += B[Math.min(h-1,y+r+1)*w+x]-B[Math.max(0,y-r)*w+x]; } } } return A; }
const WOLK = {};
function wolke(z,seed){ const key = z+'.'+seed; if (WOLK[key]) return WOLK[key]; const w = NW*NQ, h = NH*NQ, R = mulberry32(seed), A = new Float32Array(w*h);
  for (const [q,m] of [[z,.66],[z*.42,.34]]){ const c = Math.ceil(w/q)+2, r = Math.ceil(h/q)+2, N = Array.from({length:c*r},R), f3 = t => t*t*(3-2*t);
    for (let y=0;y<h;y++) for (let x=0;x<w;x++){ const u = x/q, v = y/q, i = u|0, j = v|0, f = f3(u-i), g = f3(v-j), n = j*c+i; A[y*w+x] += m*((N[n]*(1-f)+N[n+1]*f)*(1-g)+(N[n+c]*(1-f)+N[n+c+1]*f)*g); } }
  return WOLK[key] = A; }
function feld(T){ const w = NW*NQ, A = new Float32Array(w*NH*NQ); for (const i of T){ const x0 = (i%NW)*NQ, y0 = ((i/NW)|0)*NQ; for (let y=y0;y<y0+NQ;y++) A.fill(1,y*w+x0,y*w+x0+NQ); } return A; }
function maskeB(A,b,f){   // Ausschnitt b (in Blöcken) als weiche Maske
  const w = NW*NQ, H = NH*NQ, W = Math.round(b.w*NQ), Hh = Math.round(b.h*NQ), [c,x] = mkCv(W,Hh), d = x.createImageData(W,Hh), x0 = Math.round(b.x*NQ), y0 = Math.round(b.y*NQ);
  for (let y=0;y<Hh;y++) for (let q=0;q<W;q++){ const a = x0+q, e = y0+y; if (a < 0 || e < 0 || a >= w || e >= H) continue; const i = e*w+a; d.data[(y*W+q)*4+3] = Math.max(0,Math.min(1,f(A[i],i)))*255; }
  x.putImageData(d,0,0); return c; }

// ---------- Raumbild einer Zone: Wand, Boden, höchstens drei Dinge. Wird nur neu gemalt, wenn Plan oder Stufe sich ändern ----------
const RBILD = {}, RMAR = 1.25;
const raumArt = (c,id) => id === LAGER ? 'lager' : id === BRUT ? 'brut' : 's5_'+c.rev.deck[id-1]+'_'+(stOf(c,c.rev.deck[id-1])-1);
const mixC = (a,b,t) => { const p = s => { if (s[0] === '#') return [1,3,5].map(i => parseInt(s.length < 7 ? s[(i+1)/2]+s[(i+1)/2] : s.slice(i,i+2),16)); return s.match(/[\d.]+/g).slice(0,3).map(Number); }, A = p(a), B = p(b); return 'rgb('+A.map((v,i) => Math.round(v+(B[i]-v)*t)).join(',')+')'; };
const alphaC = (c,a) => mixC(c,c,0).replace('rgb(','rgba(').replace(')',','+a+')');
function bodenB(y,q,L,R,s){   // läuft zu offenen Seiten flach aus und steigt an Wänden etwas an
  const w = NB, n = Math.max(8,Math.round((q.x1-q.x0)/9)), P = [], e = t => { t = Math.max(0,Math.min(1,t)); return t*t*(3-2*t); };
  for (let i=0;i<=n;i++){ const u = q.x0+(q.x1-q.x0)*i/n, a = u-q.x0, b = q.x1-u; let h = w*(.27+Math.sin(u*.036)*.035+Math.sin(u*.09+2)*.02); h *= (q.l ? e(a/w*1.15) : 1+.5*(1-e(a/w*1.6)))*(q.re ? e(b/w*1.15) : 1+.5*(1-e(b/w*1.6))); P.push([u,q.y-h]); }
  y.save(); y.beginPath(); y.moveTo(q.l ? q.x0+w*.5 : q.x0-12,q.y+12); if (!q.l) y.lineTo(q.x0-12,P[0][1]); P.forEach(p => y.lineTo(p[0],p[1])); if (q.re) y.lineTo(q.x1-w*.5,q.y+12); else { y.lineTo(q.x1+12,P[n][1]); y.lineTo(q.x1+12,q.y+12); } y.closePath();
  const g = y.createLinearGradient(0,q.y-w*.36,0,q.y+4); g.addColorStop(0,mixC(L.b[0],'#6a4028',.14)); g.addColorStop(1,mixC(L.b[1],'#4a2818',.3)); y.fillStyle = g; y.fill(); y.clip(); if (L.tx) L.tx(y,q.x0-4,q.y-w*.24,q.x1-q.x0+8,q.y+4,R,s); y.restore();
  y.strokeStyle = alphaC(mixC(L.b[0],'#ffffff',.35),.5); y.lineWidth = 2; y.lineJoin = 'round'; y.beginPath(); P.forEach((p,i) => i ? y.lineTo(p[0],p[1]) : y.moveTo(p[0],p[1])); y.stroke();
}
// Brutstätte: Wände aus Lehm, in jedem Block drei Wiegen. Jedes Tier liegt in seiner eigenen
const BRUTBIO = {b:['#e8b088','#a86a48'], ruhe:.12, w:(y,x,o,w,h,R,s) => { y.fillStyle = kwMus(y,'gangwand',.47); y.fillRect(x,o,w,h); y.fillStyle = 'rgba(170,84,44,.3)'; y.fillRect(x,o,w,h); for (let k=0,v=o;v<o+h;k++,v+=s*(.5+R()*.5)){ y.strokeStyle = k%2 ? 'rgba(255,214,170,.16)' : 'rgba(84,40,20,.16)'; y.lineWidth = s*.2; y.beginPath(); y.moveTo(x,v); for (let a=0;a<=w;a+=s) y.lineTo(x+a,v+Math.sin(a*.02+k*1.7)*s*.22); y.stroke(); } },
  tx:(y,x,o,w,u,R) => { for (let i=0;i<w*(u-o)/46;i++) oval(y,x+R()*w,o+R()*(u-o),1.4+R()*1.5,1+R(),0,R() < .5 ? '#ffe0c0' : '#b87450'); }};
const wiege = n => [[-.31,.2],[0,.24],[.31,.2]][n] || [((n%3)-1)*.2,.02];
function wiegeBild(x,a,b,s,n){ const i = kw('wiege3'), w = s*.4; if (n%3 === 0) for (let k=0;k<30;k++){ const u = hash2(k,n,8), v = hash2(k,n,9); kwLeg(x,v < .3 ? 'scholle' : 'krume',['#a06a3c','#8c5630','#b07844'][k%3],k%4,a+(u*1.04-.21)*s,b+s*(.1+.12*v),s*(.035+.04*hash2(k,n,7))); } x.drawImage(i,a-w/2,b-w*.5,w,w); for (let k=0;k<9;k++){ const u = k/4-1; kwLeg(x,'krume',['#b98350','#a06a3c','#8c5630'][k%3],k%4,a+u*s*.16,b+s*(.145-.04*u*u)+hash2(k,n,3)*s*.02,s*(.026+.022*hash2(k,n,5))); } }   // Lehmschale, in den Boden geformt
const LAGERBIO = {b:['#c0a866','#8a7038'], ruhe:0, w:(y,x,o,w,h) => { y.fillStyle = kwMus(y,'gangwand',.47); y.fillRect(x,o,w,h); y.fillStyle = 'rgba(92,92,24,.34)'; y.fillRect(x,o,w,h); }};
function raumBild(c,id){
  const N = c.nest, Z = []; for (let i=0;i<N.rv.length;i++) if (N.rv[i] === id) Z.push(i); if (!Z.length) return null;
  const da = (x,y) => inNest(x,y) && (N.t[nIdx(x,y)] === 0), zu = (x,y) => inNest(x,y) && N.rv[nIdx(x,y)] === id, XY = Z.map(i => [i%NW,(i/NW)|0]);
  const art = raumArt(c,id), key = art+'|'+XY.map(([x,y]) => x+'.'+y+(da(x,y+1) ? 1 : 0)+(da(x,y-1) ? 1 : 0)+(da(x-1,y) ? 1 : 0)+(da(x+1,y) ? 1 : 0)).join(); let r = RBILD[id]; if (r && r.key === key) return r;
  const xs = XY.map(p => p[0]), ys = XY.map(p => p[1]), bx = Math.min(...xs)-RMAR, by = Math.min(...ys)-RMAR, b = {x:bx, y:by, w:Math.max(...xs)+1+RMAR-bx, h:Math.max(...ys)+1+RMAR-by}, W = b.w*NB, H = b.h*NB, Q = NB/1.78;
  const [t,y] = mkCv(W,H), [d,z] = mkCv(W,H); r = RBILD[id] = {key, b, t, d, c0:'#d8a566', Z}; const LL = biom(), L = id === BRUT ? BRUTBIO : id === LAGER ? LAGERBIO : LL && id <= 10 && isG(c.rev.deck[id-1]) ? zuRaum(c.rev.deck[id-1],stOf(c,c.rev.deck[id-1])) : LL && (LL.BIO[art] || LL.BIO[art.replace(/^s5_(\w+)_\d$/,'r_$1')]);
  if (!L || !L.b){ y.fillStyle = id === LAGER ? '#a9cbd6' : id === BRUT ? '#c98a58' : rcol[id-1]; r.c0 = id === LAGER ? '#c3d3cf' : id === BRUT ? '#e0b088' : '#d8a566'; y.globalAlpha = .55; y.fillRect(0,0,W,H); return r; }   // Lager und Brutstätte: Sandboden mit eigenem Schimmer
  r.c0 = L.b[0]; const sd = 6*7+id;
  for (const x of [y,z]){ x.lineJoin = x.lineCap = 'round'; }
  try {
    y.save(); if (L.w) L.w(y,0,0,W,H,mulberry32(sd),Q); else { y.fillStyle = L.b[1]; y.fillRect(0,0,W,H); } y.restore(); y.fillStyle = alphaC(mixC(L.b[0],L.b[1],.55),L.ruhe ?? .32); y.fillRect(0,0,W,H);
    const lauf = []; for (const [x,q] of XY.filter(([x,q]) => !da(x,q+1) && !zu(x,q+1)).sort((p,q) => p[1]-q[1] || p[0]-q[0])){ const l = lauf[lauf.length-1]; if (l && l.r === q && l.c1 === x-1) l.c1 = x; else lauf.push({r:q,c0:x,c1:x}); }
    if (id !== LAGER) for (const l of lauf){ const lo = da(l.c0-1,l.r), ro = da(l.c1+1,l.r); y.save(); bodenB(y,{x0:(l.c0-(lo && !da(l.c0-1,l.r+1) ? 1 : 0)-b.x)*NB, x1:(l.c1+1+(ro && !da(l.c1+1,l.r+1) ? 1 : 0)-b.x)*NB, y:(l.r+1-b.y)*NB, l:lo && da(l.c0-1,l.r+1), re:ro && da(l.c1+1,l.r+1)},L,mulberry32(sd+5),Q); y.restore(); }
    // höchstens drei Dinge: Nestzeichen, eine Pflanze, ein Ding gegenüber
    const RO = mulberry32(sd+3), leer = f => !f || f.toString() === '()=>{}' || f === LL.PFL.wurzel, bo = XY.filter(([x,q]) => !da(x,q+1)), de = XY.filter(([x,q]) => !da(x,q-1)), mi = xs.reduce((s,v) => s+v,0)/xs.length, ab = (p,q) => Math.abs(p[0]-q[0])*1.2+Math.abs(p[1]-q[1]), s = Q*1.05, weg = [];
    z.save(); if (L.mitte) L.mitte(z,RMAR*NB,RMAR*NB,W-2*RMAR*NB,H-2*RMAR*NB,Q,RO); z.restore();
    const nimm = (K,wo) => { const m = K.filter(p => weg.every(q => Math.abs(p[0]-q[0]) > 1.1 || Math.abs(p[1]-q[1]) > 1)).sort(wo)[0]; if (m) weg.push(m); return m; };
    const stell = (fn,p,oben,q) => { if (!fn || !p) return; z.save(); fn(z,(p[0]+.5-b.x)*NB+(RO()-.5)*Q*.3, oben ? (p[1]-b.y)*NB-1 : (p[1]+1-b.y)*NB-4, s*q, RO); z.restore(); };
    if (L.nest){ const U = []; for (const [x,q] of (L.oben ? de : bo).slice().sort((p,q) => p[1]-q[1] || p[0]-q[0])){ const u = U[U.length-1]; if (u && u[1] === q && u[0]+u[2] === x) u[2]++; else U.push([x,q,1]); } U.sort((p,q) => q[2]-p[2]); const u = U[0]; if (u){ const p = [u[0]+(u[2]-1)/2,u[1]]; weg.push(p); stell(L.nest,p,L.oben,u[2] > 1 ? 1.22 : .8); } }
    const st = (L.st || []).filter(q => !leer(q)), ha = (L.ha || []).filter(q => !leer(q)), fern = k => (p,q) => { const n = weg[k < 0 ? weg.length-1 : k] || [mi,0]; return ab(q,n)-ab(p,n) || p[0]-q[0]; };
    if (id <= 10){ if (st[0]) stell(st[0],nimm(bo,fern(0)),0,1.12); if (ha[0] && !L.oben) stell(ha[0],nimm(de,fern(-1)),1,1.05); else if (st[1]) stell(st[1],nimm(bo,fern(-1)),0,.98); }
    if (id === BRUT) for (const i of Z) for (let n=0;n<3;n++){ const p = wiege(n); wiegeBild(z,(i%NW+.5+p[0]-b.x)*NB,(((i/NW)|0)+.5+p[1]-b.y)*NB,NB,i*3+n); }
  } catch(e){ DBG.errors.push({t:0, msg:'Raum '+art+': '+e.message}); }
  return r;
}

function eingangBild(x,S,erde){   // Gras und Hügel mit dem Eingang, wächst mit jedem Block Erde
  const ts = NB, W = NW*NB, cx = NW>>1;
  const R2 = mulberry32(9), mx = (cx+.5)*ts, hu = .55+.75*Math.min(1,erde/60), mw = ts*(1.1+hu*.55), gc = [['#4c9a34','#68b844','#3b7f2b'],['#58a838','#74c44a','#448f2e'],['#a89040','#c2a850','#8a7432'],['#dfe8ee','#f4f8fa','#c6d4dd']][S.i];
  for (let q=0;q<W;q+=3.6){ const a = R2(), b = R2(), e = R2(); if (Math.abs(q-mx) < mw*.86) continue; x.strokeStyle = gc[a*3|0]; x.lineWidth = 3.4; x.beginPath(); x.moveTo(q,4); x.quadraticCurveTo(q,-8,q+(b-.5)*15,-12-e*ts*.36); x.stroke(); }
  const hh = ts*hu; x.fillStyle = '#b87a45'; x.strokeStyle = '#2c1709'; x.lineWidth = 4.5; x.beginPath(); x.moveTo(mx-mw,5); x.quadraticCurveTo(mx-ts*.7,-hh,mx-ts*.32,-hh); x.lineTo(mx+ts*.32,-hh); x.quadraticCurveTo(mx+ts*.7,-hh,mx+mw,5); x.quadraticCurveTo(mx,ts*.16,mx-mw,5); x.fill(); x.stroke();
  const R3 = mulberry32(4); for (let k=0;k<26;k++){ const u = (R3()-.5)*1.5, v = R3(); oval(x,mx+u*mw*(1-v*.55),-hh*v*.85*(1-Math.abs(u)*.5),2.4,2,0,R3() < .5 ? 'rgba(60,32,12,.4)' : 'rgba(255,225,175,.45)'); }
  oval(x,mx,-hh,ts*.3,ts*.1,0,'#2a1408');
}
// Rand der Höhle. Alles hängt nur am Ort, damit beim Graben nichts umspringt. ton(Zone) gibt die Farbe des Raums
const SAUM = {rufa:['nadel','#a8743a','#c8924c','#8c5c2a','#d8a860']}, LAUB = ['blatt','#6f7a2c','#8f8a34','#a8843a','#5f7a30'], NORM = Array.from({length:8}, (_,i) => [Math.cos(i*.7854),Math.sin(i*.7854)]);
function kanteBild(x,c,p,ton){
  const q = 14, w = NW*q, h = NH*q, N = c.nest, [,m] = mkCv(w,h); m.scale(q/NB,q/NB); m.fillStyle = '#fff'; m.fill(p); const D = m.getImageData(0,0,w,h).data, f = q/NB, A = (a,b) => { a = a*f|0; b = b*f|0; return a >= 0 && b >= 0 && a < w && b < h && D[(b*w+a)*4+3] > 127; };
  const g = NB*.12, n = Math.ceil(NW*NB/g), k = Math.ceil(NH*NB/g), da = new Map(), S = [], B = [], H = NH*NB, zo = (a,b) => { const u = Math.floor(a/NB), v = Math.floor(b/NB); if (!inNest(u,v)) return 0; const i = nIdx(u,v); return N.t[i] === 0 && N.fit[i] ? N.rv[i] : 0; };
  for (let j=0;j<k;j++) for (let i=0;i<n;i++){ const a = (i+.5+(hash2(i,j,1)-.5)*.9)*g, b = (j+.5+(hash2(i,j,2)-.5)*.9)*g; if (b < NB*.1 || A(a,b)) continue; let X = 0, Y = 0; for (const [u,v] of NORM) if (A(a+u*NB*.15,b+v*NB*.15)){ X += u; Y += v; } if (!X && !Y) continue; const l = Math.hypot(X,Y) || 1; X /= l; Y /= l;
    const s = hash2(i,j,3), r = NB*(.07+s*s*.15); let eng = false; for (let v=-3;v<=0 && !eng;v++) for (let u=-3;u<=3;u++){ const o = da.get((j+v)*n+i+u); if (o && Math.hypot(o[0]-a,o[1]-b) < (o[2]+r)*.66){ eng = true; break; } }
    const z = zo(a+X*NB*.4,b+Y*NB*.4), sa = z === LAGER ? LAUB : z && z <= 10 ? SAUM[c.rev.deck[z-1]] : null; if (sa && Y > -.75) for (let e=0;e<(sa === LAUB ? 1 : 2);e++){ const t = hash2(i,j,20+e), d = NB*(sa === LAUB ? .04+.12*t : .02+.34*t); S.push([d,sa,a+X*d,b+Y*d,Math.atan2(Y,X)+(sa === LAUB ? 0 : 1.571)+(hash2(i,j,30+e)-.5)*.9,NB*(sa === LAUB ? .19+.1*t : .18+.05*t),1+(t*97%4|0)]); }
    if (eng) continue; da.set(j*n+i,[a,b,r]); B.push([a,b,r,z,Y,i*5+j*3]); }
  S.sort((a,b) => b[0]-a[0]); for (const [,sa,a,b,t,r,e] of S) kwLeg(x,sa[0],sa[e],e,a,b,r,t);
  const TON = {}; B.sort((a,b) => a[1]-b[1]); for (const [a,b,r,z,Y,s] of B){ const e = Math.min(3,b/H*4|0), u = Y < -.6 ? 1 : 0, id = z+'.'+e+'.'+u; let col = TON[id]; if (!col){ const t = z && ton(z); col = KW.zeug.mix(u ? '#a87042' : '#8a5030','#4a2418',e*.11); if (t) col = KW.zeug.mix(col,hexC(t),.3); TON[id] = col; } kwLeg(x,'scholle',col,s%7,a,b,r); }
  const K = []; for (let u=1;u<w-1;u++) for (let v=q;v<h-1;v++) if (D[(v*w+u)*4+3] > 127 && D[((v+1)*w+u)*4+3] <= 127) for (let e=0;e<2;e++){ const t = hash2(u,v,40+e); K.push([(u+hash2(u,v,50+e))/f,(v+1)/f+NB*(.05*hash2(u,v,60+e)-.03),NB*(.022+t*t*.055),t]); }
  K.sort((a,b) => a[1]-b[1]); for (const [a,b,r,t] of K) kwLeg(x,'krume',['#c08a56','#b98350','#a5703f','#8c5630'][t*89%4|0],t*53%4|0,a,b,r);
}
const hexC = c => c[0] === '#' ? c : '#'+c.match(/[\d.]+/g).slice(0,3).map(v => Math.round(v).toString(16).padStart(2,'0')).join('');
// ---------- Das ganze Nest ----------
const PAL_N = {w:'#5e3a22', f:'#d8a566', l:'#e9b77c'}, NEST = {key:'', cv:null, sc:null};
function nestBild(c,S){
  const N = c.nest, R = c.rev, key = [G.opts.seed,G.opts.mode,G.opts.level,G.biome,S.i,N.ver,R.mv,Math.min(8,(N.hug || 0)/8|0),c.chambers[0].gx,c.chambers[0].gy,NEST.nr,c.qKey].join('|');
  if (key === NEST.key) return NEST.cv;
  bauFoto(c);
  const W = NW*NB, H = (NH+NO)*NB, w = NW*NQ, h = NH*NQ, ts = NB, cx = NW>>1, t = N.t;
  if (!NEST.cv){ NEST.cv = mkCv(W,H)[0]; NEST.sc = [mkCv(W,H-NO*NB)[0]]; }
  const x = NEST.cv.getContext('2d'); x.setTransform(1,0,0,1,0,0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0,0,W,H); x.setTransform(1,0,0,1,0,NO*NB); x.lineCap = x.lineJoin = 'round'; x.imageSmoothingEnabled = true;
  x.drawImage(erdeBild(),0,0);
  const offen = []; for (let i=0;i<t.length;i++) if (t[i] === 0) offen.push(i);
  const Z = {}; for (let i=0;i<t.length;i++) if (N.rv[i] && N.fit[i] && t[i] === 0) (Z[N.rv[i]] = Z[N.rv[i]] || []).push(i);
  const ids = Object.keys(Z).map(Number), rb = ids.map(id => raumBild(c,id)), zone = new Set(ids.flatMap(id => Z[id]));
  // Gewichte: jedes Feld weich und unregelmäßig, dann im Verhältnis zueinander
  const gew = (T,k) => { const A = weich(feld(T),w,h,Math.round(NQ*.42)), M = wolke(NQ*.55,78+k*7); for (let i=0;i<A.length;i++){ const v = A[i]; if (v > 0 && v < 1) A[i] = Math.pow(Math.max(0,Math.min(1,v+(M[i]-.5)*3.4*v*(1-v))),1.6); } return A; };
  const G0 = gew(offen.filter(i => !zone.has(i)),0), GW = ids.map((id,k) => gew(Z[id],id)), vor = G0, NE = wolke(NQ*.42,46);
  // 1. Der Baustoff des Reviers wächst in die Erde hinein
  x.save(); x.beginPath(); x.rect(0,4,W,H); x.clip();
  ids.forEach((id,k) => { const r = rb[k], b = r.b, A = weich(feld(Z[id]),w,h,Math.round(NQ*.3)), [e,y] = mkCv(b.w*NB,b.h*NB); y.drawImage(r.t,0,0); y.fillStyle = alphaC(mixC(r.c0,'#4a2818',.6),.5); y.fillRect(0,0,e.width,e.height); y.globalCompositeOperation = 'destination-in'; y.drawImage(maskeB(A,b,(v,i) => (v+(NE[i]-.5)*.5-.1)*1.9),0,0,e.width,e.height); x.globalAlpha = .58; x.drawImage(e,b.x*NB,b.y*NB); }); x.restore();
  // 2. Höhle: dunkle Rückwand unter jeder Decke, heller Sandboden
  const p = fieldPath((a,b) => b < 0 ? a === cx : inNest(a,b) && t[nIdx(a,b)] === 0, ts, .5), [C1] = NEST.sc; NEST.p = p;
  x.save(); x.beginPath(); x.rect(0,-1,W,H); x.clip(); const VO = weich(feld(offen),w,h,Math.round(NQ*.34)), ganz = {x:0,y:0,w:NW,h:NH}, dunkel = f => { const m = maskeB(VO,ganz,f), z = m.getContext('2d'); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#200a03'; z.fillRect(0,0,m.width,m.height); return m; }; x.drawImage(dunkel(v => v*1.15),0,ts*.06,W,H-NO*NB);
  const y = C1.getContext('2d'); y.setTransform(1,0,0,1,0,0); y.globalCompositeOperation = 'source-over'; y.globalAlpha = 1; y.clearRect(0,0,W,H); y.lineJoin = 'round';
  y.save(); y.clip(p); y.fillStyle = kwMus(y,'gangwand',.47); y.fillRect(0,-ts,W,H+ts); y.fillStyle = 'rgba(74,32,12,.24)'; y.fillRect(0,-ts,W,H+ts);
  // Königin: warmes Licht im Sand, kein farbiges Leuchten
  const q = c.chambers[0], qx = (q.gx+1)*ts, qy = (q.gy+1.1)*ts, qg = y.createRadialGradient(qx,qy,0,qx,qy,ts*3.4); qg.addColorStop(0,'rgba(255,217,160,.5)'); qg.addColorStop(1,'rgba(255,217,160,0)'); y.fillStyle = qg; y.fillRect(qx-ts*4,qy-ts*4,ts*8,ts*8);
  // 3. Reviere nach Gewicht darüber
  ids.forEach((id,k) => { const r = rb[k], b = r.b, A = GW[k]; for (let i=0;i<vor.length;i++) vor[i] += A[i]; const [e,z] = mkCv(b.w*NB,b.h*NB); z.drawImage(r.t,0,0); z.globalCompositeOperation = 'destination-in'; r.m = maskeB(A,b,(v,i) => vor[i] > .001 ? v/vor[i]*Math.min(1,vor[i]*3) : 0); z.drawImage(r.m,0,0,e.width,e.height); y.drawImage(e,b.x*NB,b.y*NB); });
  // Einrichtung kommt erst, wenn alle Blöcke des Raums eingeknetet sind; beim Vergrößern bleibt so lange die bisherige stehen. Wiegen gehören zu ihrem Block
  const neu = !N.deko, D = N.deko || (N.deko = {}); ids.forEach((id,k) => { const r = rb[k]; if (id === BRUT){ for (const i of Z[id]){ const u = i%NW, v = (i/NW)|0; y.drawImage(r.d,(u-r.b.x)*NB,(v-r.b.y)*NB,NB,NB,u*NB,v*NB,NB,NB); } return; } if (neu || r.Z.every(i => N.fit[i])) D[id] = {d:r.d, b:r.b}; const d = D[id]; if (d && (id <= 10 ? Z[id].length >= NATUR[R.deck[id-1]].min : true)) y.drawImage(d.d,d.b.x*NB,d.b.y*NB); });
  // Schatten unter der Decke
  y.drawImage(dunkel(v => Math.pow(Math.max(0,1-v),1.25)*.95),ts*.05,ts*.12,W,H-NO*NB); y.restore(); x.drawImage(C1,0,0);
  // 4. Rand: dünne dunkle Linie, darauf halb in der Erde steckende Schollen, am Boden Krümel
  x.strokeStyle = '#2a1108'; x.lineWidth = ts*.07; x.stroke(p); x.restore(); kanteBild(x,c,p,id => { const k = ids.indexOf(id); return k < 0 ? null : rb[k].c0; });
  // 5. Gras und Hügel: der Eingang wächst mit jedem Block Erde
  (H7() ? H7().seite[hugArt(c.qKey)] : eingangBild)(x,S,(N.hug || 0)); NEST.key = key; return NEST.cv;
}
let erdeK = '', erdeC = null;
// Fels: benachbarte Steinblöcke sind ein einziger Felsen mit einem Umriss, großen Bruchflächen und wenigen Rissen. Erde und Kiesel greifen über seinen Rand
function felsBild(x,t,W,H,sd){
  const F = []; for (let i=0;i<t.length;i++) if (t[i] === 3) F.push(i); if (!F.length) return; const ist = (a,b) => inNest(a,b) && t[nIdx(a,b)] === 3, B = NB, h = (a,b,k) => hash2(a,b,sd+k), OL = '#1c100e';
  const E = []; for (const i of F){ const u = i%NW, v = (i/NW)|0; for (const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]) if (!ist(u+dx,v+dy)) E.push([u,v,dx,dy]); }
  // Umriss: Kanten der Blöcke zu Ringen verbunden, Ecken abgeschlagen, dazwischen unregelmäßig gebrochen
  const N = new Map(), key = (a,b) => a+'_'+b; for (const [u,v,dx,dy] of E){ const [a,b] = dy < 0 ? [[u,v],[u+1,v]] : dx > 0 ? [[u+1,v],[u+1,v+1]] : dy > 0 ? [[u+1,v+1],[u,v+1]] : [[u,v+1],[u,v]], k = key(...a); (N.get(k) || N.set(k,[]).get(k)).push([a,b]); }
  const P = new Path2D(), rand = []; for (const l of N.values()) while (l.length){ let [a,b] = l.pop(); const R = [[a,b]]; for (let n=0;n<4000;n++){ const w = N.get(key(...b)); if (!w || !w.length) break; const d = [b[0]-a[0],b[1]-a[1]], g = w.findIndex(q => (q[1][0]-q[0][0])*d[1]-(q[1][1]-q[0][1])*d[0] < 0), q = w.splice(g < 0 ? 0 : g,1)[0]; R.push(q); [a,b] = q; }
    const Q = []; R.forEach(([p,q],n) => { const dx = q[0]-p[0], dy = q[1]-p[1], vor = R[(n+R.length-1)%R.length], nach = R[(n+1)%R.length], eA = (vor[1][0]-vor[0][0]) !== dx || (vor[1][1]-vor[0][1]) !== dy, eB = (nach[1][0]-nach[0][0]) !== dx || (nach[1][1]-nach[0][1]) !== dy, o = (m,k) => (h(p[0]*3+m,p[1]*3+dx+dy*2,k)-.5);
      const S = eA && eB ? [.36,.64] : eA ? [.46,.8] : eB ? [.2,.54] : [.2,.62]; for (const m of S){ const r = m+o(m*10|0,41)*.12, z = o(m*10|0,57)*.2-(eA && eB ? -.02 : .05); Q.push([(p[0]+dx*r+dy*-z)*B,(p[1]+dy*r+dx*z)*B]); } });
    Q.forEach(q => { const a = q[0]/B, b = q[1]/B, k = R.length > 9 ? 1.5 : R.length > 5 ? 1 : .4; q[0] += (Math.sin(b*1.7+sd%7)+Math.sin(b*.8+a*.6+sd%5))*.11*B*k; q[1] += (Math.sin(a*1.5+sd%11)+Math.sin(a*.7-b*.5+sd%3))*.11*B*k; });   // der ganze Felsen ist in sich verzogen, nicht im Raster
    Q.forEach(q => { if (q[0] < B*.3) q[0] = -B; if (q[0] > W-B*.3) q[0] = W+B; if (q[1] > H-B*.3) q[1] = H+B; });   // am Kartenrand läuft der Fels weiter
    Q.forEach((q,n) => P[n ? 'lineTo' : 'moveTo'](...q)); P.closePath(); rand.push(...Q.map((q,n) => [q,Q[(n+1)%Q.length]])); }
  // Mulde: die Erde wird zum Felsen hin dunkler und dichter
  const M = maskeB(weich(feld(F),NW*NQ,NH*NQ,Math.round(NQ*.5)),{x:0,y:0,w:NW,h:NH},v => v*1.5), m = M.getContext('2d'); m.globalCompositeOperation = 'source-in'; m.fillStyle = '#2a0f06'; m.fillRect(0,0,M.width,M.height); x.globalAlpha = .62; x.drawImage(M,0,B*.1,W,H); x.globalAlpha = 1;
  x.save(); x.lineJoin = x.lineCap = 'round'; x.translate(0,B*.07); x.fillStyle = 'rgba(20,6,3,.6)'; x.fill(P); x.translate(0,-B*.07);
  const g = x.createLinearGradient(0,0,0,H); g.addColorStop(0,'#978676'); g.addColorStop(1,'#5a4a46'); x.fillStyle = g; x.fill(P); x.save(); x.clip(P);
  // große Bruchflächen laufen über die Blöcke hinweg
  const G = 1.7, pk = (a,b) => [(a+(h(a,b,71)-.5)*.8)*G*B,(b+(h(a,b,73)-.5)*.8)*G*B]; for (let b=-1;b<=NH/G+1;b++) for (let a=-1;a<=NW/G+1;a++){ const A = pk(a,b), C = pk(a+1,b), D = pk(a+1,b+1), K = pk(a,b+1), q = h(a,b,79) < .5; for (const [T,f] of q ? [[[A,C,D],h(a,b,83)],[[A,D,K],h(a,b,89)]] : [[[A,C,K],h(a,b,83)],[[C,D,K],h(a,b,89)]]){ x.fillStyle = f < .34 ? 'rgba(255,232,204,.075)' : f < .6 ? 'rgba(255,232,204,.02)' : 'rgba(40,18,14,.085)'; x.beginPath(); T.forEach((p,n) => x[n ? 'lineTo' : 'moveTo'](...p)); x.closePath(); x.fill(); } }
  // Licht von oben links, harter Schatten unten rechts, Erdton steigt von unten hinein
  x.save(); x.translate(-B*.07,-B*.1); x.strokeStyle = 'rgba(38,16,18,.34)'; x.lineWidth = B*.3; x.stroke(P); x.restore(); x.save(); x.translate(B*.03,B*.08); x.strokeStyle = 'rgba(255,240,218,.3)'; x.lineWidth = B*.12; x.stroke(P); x.restore();
  // wenige Risse, sie gehen über mehrere Blöcke
  for (const i of F){ const u = i%NW, v = (i/NW)|0; if (h(u,v,97) > .16) continue; let a = (u+.2+h(u,v,98)*.6)*B, b = (v+.1)*B, w = .5+h(u,v,99)*2.1; const p = [[a,b]]; for (let n=0;n<3+h(u,v,101)*3;n++){ w += (h(u+n,v,103)-.5)*1.1; a += Math.cos(w)*B*.42; b += Math.sin(w)*B*.42; p.push([a,b]); } for (const [c,l,d] of [['rgba(255,240,220,.22)',B*.035,B*.035],['rgba(30,12,14,.62)',B*.045,0]]){ x.strokeStyle = c; x.lineWidth = l; x.beginPath(); p.forEach((q,n) => x[n ? 'lineTo' : 'moveTo'](q[0]+d*.4,q[1]+d)); x.stroke(); } }
  for (const i of F){ const u = i%NW, v = (i/NW)|0; for (let n=0;n<4;n++){ const a = (u+h(u*5+n,v,107))*B, b = (v+h(u*5+n,v,109))*B; x.fillStyle = n%2 ? 'rgba(40,20,22,.22)' : 'rgba(255,240,222,.2)'; x.beginPath(); x.ellipse(a,b,B*(.018+h(u,v*5+n,113)*.03),B*.018,h(u,v,n)*3,0,6.283); x.fill(); } }
  x.restore(); for (const [a,b] of rand){ const n = b[1]-a[1], d = b[0]-a[0], l = Math.hypot(n,d) || 1; x.strokeStyle = OL; x.lineWidth = B*(.055+.05*Math.max(0,(-d+n*.4)/l)); x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); }   // Tusche: unten und rechts dicker
  // Die Erde greift über den Rand: dieselbe Erde wie ringsum, unregelmäßig, unten am meisten. Darauf liegen ihre eigenen Steine
  const k = NQ, w = NW*k, hq = NH*k, A = weich(feld(F),w,hq,Math.round(k*.3)), W1 = wolke(k*.8,131), W2 = wolke(k*.26,57), [e,y] = mkCv(W,H); const U = maskeB(A,{x:0,y:0,w:NW,h:NH},(v,n) => { const u = n+w*Math.round(k*.35) < A.length ? A[n+w*Math.round(k*.35)] : v; return v <= 0 || v >= 1 && u >= 1 ? 0 : Math.max(0,Math.min(1,(1.02-v+(v-u)*.75-(W1[n]*1.05+W2[n]*.4)*.66)*5)); });
  y.fillStyle = kwMus(y,'erdwand',.47); y.fillRect(0,0,W,H); y.fillStyle = 'rgba(52,22,8,.3)'; y.fillRect(0,0,W,H); y.globalCompositeOperation = 'destination-in'; y.drawImage(U,0,0,W,H); y.globalCompositeOperation = 'source-over'; x.save(); x.clip(P); x.globalAlpha = .55; x.filter = 'none'; { const [d,z] = mkCv(W,H); z.drawImage(U,0,0,W,H); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#2a0f06'; z.fillRect(0,0,W,H); x.drawImage(d,B*.03,B*.07); } x.globalAlpha = 1; x.drawImage(e,0,0); x.restore();
  const TON = ['#8a5a38','#7a4c2e','#94643e','#80563a']; for (const [u,v,dx,dy] of E){ if (!inNest(u+dx,v+dy)) continue; const q = c => h(u*11+dx*3,v*11+dy*3,c), n = q(127) < (dy > 0 ? .9 : dy < 0 ? .5 : .7) ? 1+(q(129) < .5 ? 1 : 0) : 0; for (let m=0;m<n;m++){ const s = q(131+m*9), o = (q(133+m*9)-.45)*.3, a = (dx ? u+(dx > 0 ? 1 : 0)+o*dx : u+s)*B, b = (dy ? v+(dy > 0 ? 1 : 0)+o*dy : v+s)*B; kwLeg(x,'scholle',KW.zeug.mix(TON[(q(137+m)*4)|0],'#241210',.12+v/NH*.42),(q(139+m)*5)|0,a,b,B*(m ? .06+q(141)*.05 : .13+q(143)*.13)); } }
  x.restore(); }
function erdeBild(){ const k = [G.opts.seed,G.opts.mode,G.opts.level,G.biome].join(); if (k === erdeK) return erdeC; erdeK = k; const W = NW*NB, H = NH*NB, [c,x] = mkCv(W,H), t = G.colonies[0].nest.t, E = EARTH[G.biome], sd = G.opts.seed|0;
  x.fillStyle = kwMus(x,'erdwand',.47); x.fillRect(0,0,W,H); const ton = (f,al,op) => { x.globalCompositeOperation = op; x.globalAlpha = al; x.fillStyle = f; x.fillRect(0,0,W,H); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; };
  if (E && G.biome !== 'forest') ton(`rgb(${E[0].join(',')})`,.62,'color');
  // Lehm: rötliche, dichtere Erde
  const LE = []; for (let i=0;i<t.length;i++) if (t[i] === 2) LE.push(i); if (LE.length){ const m = maskeB(weich(feld(LE),NW*NQ,NH*NQ,Math.round(NQ*.3)),{x:0,y:0,w:NW,h:NH},v => v*1.2-.1), z = m.getContext('2d'); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#b0401c'; z.fillRect(0,0,m.width,m.height); x.globalAlpha = .4; x.drawImage(m,0,0,W,H); x.globalAlpha = 1; }
  const g = x.createLinearGradient(0,0,0,H); g.addColorStop(0,'rgba(40,20,8,.5)'); g.addColorStop(.05,'rgba(255,206,140,.08)'); g.addColorStop(.4,'rgba(60,24,10,.14)'); g.addColorStop(1,'rgba(24,8,16,.56)'); x.fillStyle = g; x.fillRect(0,0,W,H);
  felsBild(x,t,W,H,sd);
  return erdeC = c; }
function nestFunde(c,L){
  const N = c.nest, {ts,ox,oy} = L, s = ts/22; ctx.lineCap = 'round';
  for (let pass=0;pass<2;pass++){ ctx.strokeStyle = pass ? '#b98a5a' : '#2c1408'; ctx.lineWidth = ts*(pass ? .075 : .15); ctx.beginPath(); for (let i=0;i<N.t.length;i++) if (N.t[i] === 4){ const a = tileC(L,i), y = (i/NW)|0; ctx.moveTo(a.x, y === 0 ? oy : a.y-ts*.5); ctx.quadraticCurveTo(a.x+ts*.25,a.y,a.x,a.y+ts*.5); } ctx.stroke(); }
  // Fundstücke bleiben unsichtbar, bis der Block weg ist
}
function renderNest(c,L,S,tt){   // Hintergrund: Himmel, Erde bis zum Bildrand, Nest
  const {ts,ox,oy,W,H} = L, bild = nestBild(c,S), him = H7() ? H7().HIMMEL[hugArt(c.qKey)] : ['#7fc4ee','#e2f3e2'], hi = S.i === 3 ? [mixC(him[0],'#a9bccb',.5),mixC(him[1],'#edf2f5',.5)] : him;
  const g = ctx.createLinearGradient(0,Math.min(0,oy-ts*4),0,oy); g.addColorStop(0,hi[0]); g.addColorStop(1,hi[1]); ctx.fillStyle = g; ctx.fillRect(0,0,VW,Math.max(0,oy+2));
  const E = erdeBild(); ctx.fillStyle = '#4a2a18'; ctx.fillRect(0,Math.max(0,oy),VW,VH);
  for (const s of [-1,1]) if (s < 0 ? ox > 0 : ox+W < VW){ ctx.save(); ctx.translate(s < 0 ? ox : ox+W*2,oy); ctx.scale(-1,1); if (s < 0) ctx.drawImage(E,0,0,W,H); else ctx.drawImage(E,0,0,W,H); ctx.restore(); }   // außerhalb des Grabbereichs: dieselbe Erde gespiegelt, abgedunkelt
  if (oy+H < VH){ ctx.save(); ctx.translate(0,oy+H*2); ctx.scale(1,-1); ctx.drawImage(E,ox,0,W,H); for (const s of [-1,1]) if (s < 0 ? ox > 0 : ox+W < VW){ ctx.save(); ctx.translate(s < 0 ? ox : ox+W*2,0); ctx.scale(-1,1); ctx.drawImage(E,0,0,W,H); ctx.restore(); } ctx.restore(); }   // auch unten in den Ecken, sonst steht dort eine harte Kante
  const sch = (x0,y0,x1,y1,x,y,w,h) => { const q = ctx.createLinearGradient(x0,y0,x1,y1); q.addColorStop(0,'rgba(24,10,4,0)'); q.addColorStop(1,'rgba(24,10,4,.46)'); ctx.fillStyle = q; ctx.fillRect(x,y,w,h); }, wr = ox+W, br = Math.round(W*.3), bq = Math.round(bild.width*.3), oh = NO*NB+5;   // weicher Übergang, die Wiese läuft weiter
  if (ox > 0) sch(ox,0,ox-ts*1.1,0,0,oy,ox,VH-oy); if (wr < VW) sch(wr,0,wr+ts*1.1,0,wr,oy,VW-wr,VH-oy); if (oy+H < VH) sch(0,oy+H,0,oy+H+ts*1.1,0,oy+H,VW,VH);
  for (let k=0;ox-k*br > 0;k++){ ctx.save(); if (k%2){ ctx.drawImage(bild,0,0,bq,oh,ox-(k+1)*br,oy-NO*ts,br+1,oh*ts/NB); } else { ctx.translate(ox-k*br+1,0); ctx.scale(-1,1); ctx.drawImage(bild,0,0,bq,oh,0,oy-NO*ts,br+1,oh*ts/NB); } ctx.restore(); }
  for (let k=0;wr+k*br < VW;k++){ ctx.save(); const X = bild.width-bq; if (k%2){ ctx.drawImage(bild,X,0,bq,oh,wr+k*br-1,oy-NO*ts,br+1,oh*ts/NB); } else { ctx.translate(wr+(k+1)*br,0); ctx.scale(-1,1); ctx.drawImage(bild,X,0,bq,oh,0,oy-NO*ts,br+1,oh*ts/NB); } ctx.restore(); }
  ctx.drawImage(bild,ox,oy-NO*ts,W,H+NO*ts); nestFunde(c,L);
}
function rasterZeigen(c,L,tt){   // Schaufel: Raster in der Erde, markierte Blöcke gelb. Hammer: Raster auf der freien Fläche
  const N = c.nest, {ts,ox,oy} = L, r = ts*.16, bau = rtool.k === 'bau', kasten = (i,e=1.5) => ctx.roundRect(ox+(i%NW)*ts+e,oy+((i/NW)|0)*ts+e,ts-2*e,ts-2*e,r);
  if (rtool.k === 'dig' || rtool.k === 'fill' || bau){ ctx.beginPath(); for (let i=0;i<N.t.length;i++) if (bau ? !N.rv[i] && frei(c,i) : rtool.k === 'fill' ? N.t[i] === 0 && !N.rv[i] : diggable(N.t[i])) kasten(i); if (bau){ ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fill(); } ctx.strokeStyle = bau ? 'rgba(255,255,255,.85)' : 'rgba(255,226,170,.36)'; ctx.lineWidth = bau ? 2 : 1.3; ctx.stroke(); }
  for (const [v,f,s] of [[1,'rgba(214,158,40,.72)','#ffe089'],[2,'rgba(90,150,215,.5)','#a9d6ff']]){ ctx.beginPath(); let n = 0; for (let i=0;i<N.mk.length;i++) if (N.mk[i] === v){ kasten(i,2); n++; } if (n){ ctx.fillStyle = f; ctx.fill(); ctx.strokeStyle = s; ctx.lineWidth = 2.2; ctx.stroke(); } }
  for (const k in N.pr){ const i = +k, a = tileC(L,i); if (N.t[i]){ const q = Math.min(1,N.pr[i]/RWORK[N.t[i]]); ctx.fillStyle = '#5e3a22'; ctx.beginPath(); ctx.arc(a.x,a.y,ts*.46*q,0,6.283); ctx.fill(); } }
  baustellen(c,L);   // geplante und wachsende Räume: 06f-baustelle.js
}
function koenigin(c,L,tt){   // Seitenansicht, atmet leicht und wird mit jeder Stufe größer
  if (c.flq) return; const Z = zugKoen(c,L); if (Z){ const b = koenLauf(c,tt,Z.ph*1.15/Z.gr), w = L.ts*(1.95+qSt(c)*.13)*Z.gr, h = w*b.height/b.width; ctx.save(); ctx.translate(Z.x,Z.y); ctx.scale(Z.fl,1); ctx.rotate(Z.w); ctx.translate(0,L.ts*.42); ctx.drawImage(b,-w*268/620,-h*388/430,w,h);
    for (let i=0;i<Math.min(3,c.rev.zug.rest);i++) sorte('egg',w*(.36+i*.035),-h*.22+(i&1)*L.ts*.09,L.ts*.11); ctx.restore(); if (c.hp < c.maxHp) bar(Z.x,Z.y-h*.8,L.ts*1.2,c.hp/c.maxHp,'#8fd16a'); return; }   // im Umzug, 06g-umzug.js
  const q = c.chambers[0], {ts,ox,oy} = L, st = qSt(c), b = koenJetzt(c,tt), w = ts*(1.95+st*.13), h = w*b.height/b.width, x = ox+(q.gx+1)*ts, y = oy+(q.gy+1.9)*ts, at = 1, neu = G.t-(c.rev.qstT ?? -99);
  if (neu < 3){ const k = 1-neu/3, g = ctx.createRadialGradient(x,y-h*.4,0,x,y-h*.4,ts*2.2); g.addColorStop(0,`rgba(255,214,120,${.7*k})`); g.addColorStop(1,'rgba(255,214,120,0)'); ctx.fillStyle = g; ctx.fillRect(x-ts*2.2,y-h*.4-ts*2.2,ts*4.4,ts*4.4); }
  ctx.save(); ctx.translate(x,y); ctx.scale(1/at,at); ctx.drawImage(b,-w*268/620,-h*388/430,w,h); ctx.restore();
  if (c.hp < c.maxHp) bar(x,y-h*.98,ts*1.4,c.hp/c.maxHp,'#8fd16a');
}
function brutZeichnen(b,x,y,r,tt,k){   // Ei liegt am Boden, Larve wird gefüttert, Puppe im Kokon
  ctx.save(); ctx.translate(x,y);
  if (b.t < .3){ ctx.rotate(Math.max(0,Math.sin(tt*1.7+k*2.1)-.82)*Math.sin(tt*26)*.55); ctx.translate(-x,-y); sorte('egg',x,y-r*.5,r*.62); ctx.restore(); return; }
  ctx.lineWidth = Math.max(1,r*.14);
  if (b.t < .7){ const w = r*(.75+(b.t-.3)*1.3), N = 6, hu = b.hungry ? 1.9 : 1, hell = b.hungry ? '#d8bd84' : '#fff0cf', P = []; for (let i=0;i<N;i++){ const u = i/(N-1); P.push([(-.86+u*1.72)*w*(1+.035*Math.sin(tt*2.4*hu+k)),-w*.46-w*.13*Math.sin(tt*2.4*hu+k-u*3.4)*(.35+u)-(i > 3 ? w*.06*(i-3)*(1+Math.sin(tt*3.1*hu+k)) : 0),w*(.27+.17*Math.sin(u*2.7+.35))]); }   // Larve: Ringe wellen sich, der Kopf bettelt
    for (const [a,q,d] of P) oval(ctx,a,q,d+Math.max(1,r*.13),d+Math.max(1,r*.13),0,'#5a3414'); for (const [a,q,d] of P) oval(ctx,a,q,d,d,0,hell); ctx.strokeStyle = 'rgba(150,110,60,.5)'; ctx.lineWidth = Math.max(.8,r*.08); for (const [a,q,d] of P.slice(0,5)){ ctx.beginPath(); ctx.arc(a-d*.1,q,d*.96,-1,1); ctx.stroke(); } const [a,q,d] = P[N-1]; oval(ctx,a+d*.72,q-d*.1,d*.34,d*(.26+.12*Math.max(0,Math.sin(tt*6*hu+k))),0,'#5a3414'); }
  else { if (b.t > .85) ctx.rotate(Math.sin(tt*(b.t > .95 ? 22 : 9)+k)*(b.t > .95 ? .09 : .04)); oval(ctx,0,-r*.62,r*1.15,r*.62,-.08,'#dcb77e','#5a3414'); ctx.strokeStyle = 'rgba(110,70,30,.5)'; ctx.lineWidth = Math.max(.8,r*.07); for (const q of [-.5,0,.5]){ ctx.beginPath(); ctx.moveTo(q*r-r*.2,-r*1.05); ctx.quadraticCurveTo(q*r+r*.15,-r*.6,q*r-r*.05,-r*.16); ctx.stroke(); } }
  ctx.restore();
}
const nText = (t,x,y,s,col) => { ctx.font = `700 ${s}px "Fredoka", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = s*.28; ctx.strokeStyle = 'rgba(28,13,5,.92)'; ctx.strokeText(t,x,y); ctx.fillStyle = col; ctx.fillText(t,x,y); };

// ---------- Neues Nest: ein Umriss, Sandboden, Biome je Revier, die weich ineinander und in die Erde übergehen ----------
// Alles wird einmal in ein Bild mit fester Auflösung gemalt (NB Pixel je Block) und beim Zoomen nur skaliert. Ohne ctx.filter (Safari).
const NB = 56, NQ = 8, NO = 2;   // Pixel je Block, Rasterpunkte je Block für die Übergänge, Himmel in Blöcken
let LIB = null;
function biom(){ if (LIB === null){ try { LIB = biomLib(Object.assign({}, SPECIES)); } catch(e){ LIB = false; DBG.errors.push({t:0, msg:'Biome: '+e.message}); } } return LIB; }   // fällt eine Zeichnung aus, läuft das Spiel mit schlichten Räumen weiter
const mkCv = (w,h) => { const c = document.createElement('canvas'); c.width = Math.max(1,Math.round(w)); c.height = Math.max(1,Math.round(h)); return [c,c.getContext('2d')]; };
const oval = (x,a,b,r,q,t,f,s) => { x.beginPath(); x.ellipse(a,b,Math.max(.1,r),Math.max(.1,q),t,0,6.283); if (f){ x.fillStyle = f; x.fill(); } if (s){ x.strokeStyle = s; x.stroke(); } };

// ---------- Tiere je Art und Stufe: vier Laufbilder, nach und nach gemalt ----------
const ART = {}, artJobs = [];
function artSet(sp,st){
  const k = sp+st; let a = ART[k];
  if (!a){ a = ART[k] = {fr:[], sp, st}; const L = biom(); if (L && isG(sp)) for (let f=0;f<zuFrames(SPECIES[sp].zu);f++) artJobs.push({a,f}); else if (L && L.F5.TIER[sp]) artJobs.push({a,f:0}); else if (L && L.F5.ANT[sp]) for (let f=0;f<4;f++) artJobs.push({a,f}); else a.aus = true; }
  return a.fr[0] ? a : null;
}
function artFrame(j){ const {a,f} = j; if (a.fr[f]) return; try { const src = istBild(a.sp) ? zBild(a.sp,a.st,f) : LIB.F5.tier(a.sp,a.st-1,f), [c,x] = mkCv(220,220); x.imageSmoothingQuality = 'high'; x.drawImage(src,0,0,220,220); a.fr[f] = c; } catch(e){ a.aus = true; } }
function artTick(){ if (!artJobs.length) return; const t = performance.now(); do { let k = 0; for (let i=1;i<artJobs.length;i++) if (artJobs[i].f < artJobs[k].f) k = i; artFrame(artJobs.splice(k,1)[0]); } while (artJobs.length && performance.now()-t < 5); }
const ART_K = 520/440;   // Bildbreite im Verhältnis zur Körperlänge
const artPic = (a,f) => a.fr[f] || a.fr[0];
const KLEN = {klein:.52, mittel:.74, 'groß':1.04, riesig:1.62}, antLen = sp => NATUR[sp] && NATUR[sp].gr ? KLEN[NATUR[sp].gr] : .56+.16*(SPECIES[sp].sz || 1);   // Körperlänge in Blöcken
function nestAnt(sp,st,x,y,an,len,ph){
  const a = artSet(sp,st); if (!a){ underAnt(x,y,an,len/15*1.15,SPECIES[sp].col,sp,TASKS[NATUR[sp].auf[0]].type); return; }
  const fr = artPic(a,((ph|0)%4+4)%4), w = len*ART_K, k = w/fr.width, ca = Math.cos(an), sa = Math.sin(an);
  ctx.setTransform(DPR*ca*k,DPR*sa*k,-DPR*sa*k,DPR*ca*k,x*DPR,y*DPR); ctx.drawImage(fr,-fr.width/2,-fr.height/2); ctx.setTransform(DPR,0,0,DPR,0,0);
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
const KLUMP = {sugar:'#efdcb4', crumb:'#b5804c', berry:'#9a6478', leaf:'#dfb553', aphid:'#a7b160', cake:'#c9694c', carcass:'#c58d7a', fruit:'#d98f4e'}, KLB = {};
function klumpBild(k,s,rand){ const id = k+s+rand; if (KLB[id]) return KLB[id]; const [q,x] = mkCv(80,80), r = 24; x.translate(40,40); x.beginPath();
  for (let i=0;i<=40;i++){ const w = i/40*6.2832, d = r*(1+.09*Math.sin(w*3+s*2+1)+.05*Math.sin(w*5+s*4)), a = Math.cos(w)*d*1.12, b = Math.sin(w)*d*(Math.sin(w) > 0 ? .8 : .94); i ? x.lineTo(a,b) : x.moveTo(a,b); } x.closePath();
  if (rand){ x.lineJoin = 'round'; x.lineWidth = 11; x.strokeStyle = x.fillStyle = '#3d1a0e'; x.fill(); x.stroke(); }
  else { x.fillStyle = KLUMP[k]; x.fill(); x.clip(); x.fillStyle = 'rgba(61,26,14,.24)'; x.beginPath(); x.ellipse(0,24,32,10,0,0,6.283); x.fill(); x.fillStyle = 'rgba(255,248,230,.55)'; x.beginPath(); x.ellipse(-9,-11,6.5,3.4,-.5,0,6.283); x.fill(); }
  return KLB[id] = q; }
function klumpen(L,r){ const w = r*80/24; for (const rand of [1,0]) for (const [k,x,y,s] of L) ctx.drawImage(klumpBild(rand ? '' : KLUMP[k] ? k : 'crumb',s%3,rand),x-w/2,y-w/2,w,w); }   // erst alle Ränder, dann die Farben: so verschmilzt der Haufen
const MIX0 = {leaf:3, crumb:2, sugar:1};
function mixArt(R,n){ const m = R.mix || MIX0, l = Object.keys(m).sort((a,b) => m[b]-m[a] || (a < b ? -1 : 1)), v = (n*.618034+.13)%1; return l[v < .62 || l.length < 2 ? 0 : v < .87 || l.length < 3 ? 1 : 2] || 'crumb'; }   // eine Hauptfarbe und höchstens zwei Nebenfarben, kein Regenbogen
const mixTop = R => { const m = R.mix || MIX0; return Object.keys(m).filter(k => k !== 'leaf').sort((a,b) => m[b]-m[a] || (a < b ? -1 : 1)); };
function schicht(x,x0,x1,yb,h,l,r,ts,R){   // Futter als eine goldene Masse vom Boden aus. l und r: Seite läuft frei aus, sonst stößt sie an die Wand
  const w = x1-x0, n = Math.max(2,Math.round(w/(ts*.42))), a = l ? x0+Math.min(ts*.3,w*.26) : x0-ts*.5, b = r ? x1-Math.min(ts*.3,w*.26) : x1+ts*.5, d = (b-a)/n, T = mixTop(R), bu = Math.min(ts*.09,h*.28);
  const f = () => { x.beginPath(); x.moveTo(l ? x0 : a,yb); if (l) x.quadraticCurveTo(x0+(a-x0)*.35,yb-h*.95,a,yb-h); else x.lineTo(a,yb-h); for (let i=1;i<=n;i++) x.quadraticCurveTo(a+d*(i-.5),yb-h-bu*(1.4+.6*Math.sin(i*2.3)),a+d*i,yb-h); if (r) x.quadraticCurveTo(x1-(x1-b)*.35,yb-h*.95,x1,yb); else x.lineTo(b,yb); x.closePath(); };
  x.save(); x.lineJoin = 'round'; f(); x.fillStyle = KLUMP.leaf; x.fill(); x.save(); x.clip();
  if (T[0]){ x.globalAlpha = .55; x.strokeStyle = KLUMP[T[0]]; x.lineWidth = Math.max(ts*.05,h*.24); x.beginPath(); x.moveTo(x0-ts,yb-h*.42); x.bezierCurveTo(x0+w*.3,yb-h*.66,x0+w*.65,yb-h*.16,x1+ts,yb-h*.42); x.stroke(); }
  const S = (h*w)/(ts*ts); for (let i=0;i<Math.min(60,6+S*22);i++){ const u = (i*.618034+.21)%1, v = (i*.754878+.4)%1; x.globalAlpha = .55; x.fillStyle = i%3 ? '#f3dfaa' : KLUMP[T[1]] || '#b5804c'; x.beginPath(); x.ellipse(x0+w*u,yb-h*v,ts*(.035+.02*((i*7)%3)/2),ts*.03,0,0,6.283); x.fill(); }
  x.globalAlpha = 1; x.fillStyle = 'rgba(70,28,10,.16)'; x.fillRect(x0-ts,yb-h*.13,w+ts*2,h); x.restore(); f(); x.strokeStyle = '#33170b'; x.lineWidth = Math.max(1.4,ts*.05); x.stroke(); x.restore(); }
const LAG = {key:'', cv:null, v:null, of:null};
function lagerBild(c,l,voll,chP,eng){   // die Kammer füllt sich: an die Wände angepasst, neu gemalt nur wenn sich die Höhe sichtbar ändert
  const R = c.rev, N = c.nest; if (LAG.of !== c){ LAG.of = c; LAG.v = voll; } LAG.v += (voll-LAG.v)*.08; if (Math.abs(voll-LAG.v) < .004) LAG.v = voll;
  const q = LAG.v > 0 ? Math.max(1,Math.round(LAG.v*48)) : 0, key = [NEST.key,q,chP,eng ? 1 : 0,mixTop(R).slice(0,2)].join('|'), X = l.map(i => i%NW), Y = l.map(i => (i/NW)|0), bx = Math.min(...X), by = Math.min(...Y), W = Math.max(...X)+1-bx, H = Math.max(...Y)+1-by;
  if (key !== LAG.key || !LAG.cv){ LAG.key = key; if (!LAG.cv) LAG.cv = mkCv(8,8)[0]; const v = LAG.cv; v.width = W*NB; v.height = H*NB; const x = v.getContext('2d'), S = new Set(l), bo = amBoden(c,l).slice().sort((a,b) => a-b), offen = i => N.t[i] === 0; if (q && NEST.p){ x.save(); x.translate(-bx*NB,-by*NB); x.clip(NEST.p);
      for (let k=0;k<bo.length;k++){ const a = bo[k]; let e = a; while (bo[k+1] === e+1 && (e+1)%NW) { k++; e++; } let hh = 9; for (let i=a;i<=e;i++){ let n = 0; while (S.has(i-n*NW)) n++; hh = Math.min(hh,n); }
        let x0 = (a%NW)*NB, li = offen(a-1); if (a === chP){ if (a === e) continue; x0 += NB*.86; li = true; } else if (eng){ x0 += NB*.42; li = true; } schicht(x,x0,((e%NW)+1)*NB,((a/NW|0)+1)*NB-NB*.1,Math.max(NB*.12,(hh*NB-NB*.48)*q/48),li,offen(e+1),NB,R); }
      x.globalCompositeOperation = 'destination-out'; x.lineWidth = NB*.17; x.stroke(NEST.p); x.restore(); } }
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
const BRUTBIO = {b:['#e8b088','#a86a48'], ruhe:.12, w:(y,x,o,w,h,R,s) => { y.fillStyle = '#b87850'; y.fillRect(x,o,w,h); for (let k=0,v=o;v<o+h;k++,v+=s*(.5+R()*.5)){ y.strokeStyle = k%2 ? 'rgba(255,214,170,.16)' : 'rgba(84,40,20,.16)'; y.lineWidth = s*.2; y.beginPath(); y.moveTo(x,v); for (let a=0;a<=w;a+=s) y.lineTo(x+a,v+Math.sin(a*.02+k*1.7)*s*.22); y.stroke(); } },
  tx:(y,x,o,w,u,R) => { for (let i=0;i<w*(u-o)/46;i++) oval(y,x+R()*w,o+R()*(u-o),1.4+R()*1.5,1+R(),0,R() < .5 ? '#ffe0c0' : '#b87450'); }};
const wiege = n => [[-.24,-.16],[.24,-.16],[0,.23]][n] || [((n%3)-1)*.2,.02];
function wiegeBild(x,a,b,s){ const r = s*.205; oval(x,a,b,r*1.14,r*.92,0,'#dc9e70','#4a2410'); oval(x,a,b+r*.08,r*.88,r*.66,0,'#6b3620'); x.save(); x.beginPath(); x.ellipse(a,b+r*.08,r*.88,r*.66,0,0,6.283); x.clip(); oval(x,a,b+r*.85,r,r*.6,0,'#b87450'); x.restore(); x.strokeStyle = 'rgba(255,226,190,.75)'; x.lineWidth = Math.max(1,s*.03); x.beginPath(); x.ellipse(a,b,r*1.03,r*.8,0,3.6,5.2); x.stroke(); }
function raumBild(c,id){
  const N = c.nest, Z = []; for (let i=0;i<N.rv.length;i++) if (N.rv[i] === id) Z.push(i); if (!Z.length) return null;
  const da = (x,y) => inNest(x,y) && (N.t[nIdx(x,y)] === 0), zu = (x,y) => inNest(x,y) && N.rv[nIdx(x,y)] === id, XY = Z.map(i => [i%NW,(i/NW)|0]);
  const art = raumArt(c,id), key = art+'|'+XY.map(([x,y]) => x+'.'+y+(da(x,y+1) ? 1 : 0)+(da(x,y-1) ? 1 : 0)+(da(x-1,y) ? 1 : 0)+(da(x+1,y) ? 1 : 0)).join(); let r = RBILD[id]; if (r && r.key === key) return r;
  const xs = XY.map(p => p[0]), ys = XY.map(p => p[1]), bx = Math.min(...xs)-RMAR, by = Math.min(...ys)-RMAR, b = {x:bx, y:by, w:Math.max(...xs)+1+RMAR-bx, h:Math.max(...ys)+1+RMAR-by}, W = b.w*NB, H = b.h*NB, Q = NB/1.78;
  const [t,y] = mkCv(W,H), [d,z] = mkCv(W,H); r = RBILD[id] = {key, b, t, d, c0:'#d8a566', Z}; const LL = biom(), L = id === BRUT ? BRUTBIO : LL && id <= 10 && isG(c.rev.deck[id-1]) ? zuRaum(c.rev.deck[id-1],stOf(c,c.rev.deck[id-1])) : LL && (LL.BIO[art] || LL.BIO[art.replace(/^s5_(\w+)_\d$/,'r_$1')]);
  if (!L || !L.b){ y.fillStyle = id === LAGER ? '#a9cbd6' : id === BRUT ? '#ea8fc0' : rcol[id-1]; r.c0 = id === LAGER ? '#c3d3cf' : id === BRUT ? '#f0b0c8' : '#d8a566'; y.globalAlpha = .55; y.fillRect(0,0,W,H); return r; }   // Lager und Brutstätte: Sandboden mit eigenem Schimmer
  r.c0 = L.b[0]; const sd = 6*7+id;
  for (const x of [y,z]){ x.lineJoin = x.lineCap = 'round'; }
  try {
    y.save(); if (L.w) L.w(y,0,0,W,H,mulberry32(sd),Q); else { y.fillStyle = L.b[1]; y.fillRect(0,0,W,H); } y.restore(); y.fillStyle = alphaC(mixC(L.b[0],L.b[1],.55),L.ruhe ?? .32); y.fillRect(0,0,W,H);
    const lauf = []; for (const [x,q] of XY.filter(([x,q]) => !da(x,q+1) && !zu(x,q+1)).sort((p,q) => p[1]-q[1] || p[0]-q[0])){ const l = lauf[lauf.length-1]; if (l && l.r === q && l.c1 === x-1) l.c1 = x; else lauf.push({r:q,c0:x,c1:x}); }
    for (const l of lauf){ const lo = da(l.c0-1,l.r), ro = da(l.c1+1,l.r); y.save(); bodenB(y,{x0:(l.c0-(lo && !da(l.c0-1,l.r+1) ? 1 : 0)-b.x)*NB, x1:(l.c1+1+(ro && !da(l.c1+1,l.r+1) ? 1 : 0)-b.x)*NB, y:(l.r+1-b.y)*NB, l:lo && da(l.c0-1,l.r+1), re:ro && da(l.c1+1,l.r+1)},L,mulberry32(sd+5),Q); y.restore(); }
    // höchstens drei Dinge: Nestzeichen, eine Pflanze, ein Ding gegenüber
    const RO = mulberry32(sd+3), leer = f => !f || f.toString() === '()=>{}' || f === LL.PFL.wurzel, bo = XY.filter(([x,q]) => !da(x,q+1)), de = XY.filter(([x,q]) => !da(x,q-1)), mi = xs.reduce((s,v) => s+v,0)/xs.length, ab = (p,q) => Math.abs(p[0]-q[0])*1.2+Math.abs(p[1]-q[1]), s = Q*1.05, weg = [];
    z.save(); if (L.mitte) L.mitte(z,RMAR*NB,RMAR*NB,W-2*RMAR*NB,H-2*RMAR*NB,Q,RO); z.restore();
    const nimm = (K,wo) => { const m = K.filter(p => weg.every(q => Math.abs(p[0]-q[0]) > 1.1 || Math.abs(p[1]-q[1]) > 1)).sort(wo)[0]; if (m) weg.push(m); return m; };
    const stell = (fn,p,oben,q) => { if (!fn || !p) return; z.save(); fn(z,(p[0]+.5-b.x)*NB+(RO()-.5)*Q*.3, oben ? (p[1]-b.y)*NB-1 : (p[1]+1-b.y)*NB-4, s*q, RO); z.restore(); };
    if (L.nest){ const U = []; for (const [x,q] of (L.oben ? de : bo).slice().sort((p,q) => p[1]-q[1] || p[0]-q[0])){ const u = U[U.length-1]; if (u && u[1] === q && u[0]+u[2] === x) u[2]++; else U.push([x,q,1]); } U.sort((p,q) => q[2]-p[2]); const u = U[0]; if (u){ const p = [u[0]+(u[2]-1)/2,u[1]]; weg.push(p); stell(L.nest,p,L.oben,u[2] > 1 ? 1.22 : .8); } }
    const st = (L.st || []).filter(q => !leer(q)), ha = (L.ha || []).filter(q => !leer(q)), fern = k => (p,q) => { const n = weg[k < 0 ? weg.length-1 : k] || [mi,0]; return ab(q,n)-ab(p,n) || p[0]-q[0]; };
    if (id <= 10){ if (st[0]) stell(st[0],nimm(bo,fern(0)),0,1.12); if (ha[0] && !L.oben) stell(ha[0],nimm(de,fern(-1)),1,1.05); else if (st[1]) stell(st[1],nimm(bo,fern(-1)),0,.98); }
    if (id === BRUT) for (const i of Z) for (let n=0;n<3;n++){ const p = wiege(n); wiegeBild(z,(i%NW+.5+p[0]-b.x)*NB,(((i/NW)|0)+.5+p[1]-b.y)*NB,NB); }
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
// ---------- Das ganze Nest ----------
const PAL_N = {w:'#5e3a22', f:'#d8a566', l:'#e9b77c'}, NEST = {key:'', cv:null, sc:null};
function nestBild(c,S){
  const N = c.nest, R = c.rev, key = [G.opts.seed,G.opts.mode,G.opts.level,G.biome,S.i,N.ver,R.mv,Math.min(8,(N.hug || 0)/8|0),c.chambers[0].gx,c.chambers[0].gy,NEST.nr,c.qKey].join('|');
  if (key === NEST.key) return NEST.cv;
  const W = NW*NB, H = (NH+NO)*NB, w = NW*NQ, h = NH*NQ, ts = NB, cx = NW>>1, t = N.t;
  if (!NEST.cv){ NEST.cv = mkCv(W,H)[0]; NEST.sc = [mkCv(W,H-NO*NB)[0],mkCv(W,H-NO*NB)[0]]; }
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
  const p = fieldPath((a,b) => b < 0 ? a === cx : inNest(a,b) && t[nIdx(a,b)] === 0, ts, .5), [C1,C2] = NEST.sc; NEST.p = p;
  x.save(); x.beginPath(); x.rect(0,-1,W,H); x.clip(); x.strokeStyle = 'rgba(18,8,4,.32)'; x.lineWidth = ts*.36; x.stroke(p);
  const y = C1.getContext('2d'); y.setTransform(1,0,0,1,0,0); y.globalCompositeOperation = 'source-over'; y.globalAlpha = 1; y.clearRect(0,0,W,H); y.lineJoin = 'round';
  y.save(); y.clip(p); y.fillStyle = PAL_N.w; y.fillRect(0,0,W,H); y.fillStyle = 'rgba(10,4,2,.22)'; y.fillRect(0,0,W,H);
  y.save(); y.translate(0,ts*.4); y.strokeStyle = 'rgba(15,6,2,.35)'; y.lineWidth = ts*.14; y.stroke(p); y.clip(p); y.fillStyle = PAL_N.f; y.fillRect(0,-ts,W,H); const Rk = mulberry32(5); for (let k=0;k<NW*NH*2;k++) oval(y,Rk()*W,Rk()*H,ts*(.03+Rk()*.05),ts*(.02+Rk()*.03),0,Rk() < .5 ? 'rgba(255,250,225,.3)' : 'rgba(90,40,10,.16)'); y.restore();
  // Königin: Schimmer in ihrer Farbe im Sand
  const q = c.chambers[0], qx = (q.gx+1)*ts, qy = (q.gy+1.1)*ts, qg = y.createRadialGradient(qx,qy,0,qx,qy,ts*1.7); qg.addColorStop(0,alphaC(QUEENS[c.qKey].c,.5)); qg.addColorStop(1,alphaC(QUEENS[c.qKey].c,0)); y.fillStyle = qg; y.fillRect(qx-ts*2,qy-ts*2,ts*4,ts*4);
  // 3. Reviere nach Gewicht darüber
  ids.forEach((id,k) => { const r = rb[k], b = r.b, A = GW[k]; for (let i=0;i<vor.length;i++) vor[i] += A[i]; const [e,z] = mkCv(b.w*NB,b.h*NB); z.drawImage(r.t,0,0); z.globalCompositeOperation = 'destination-in'; r.m = maskeB(A,b,(v,i) => vor[i] > .001 ? v/vor[i]*Math.min(1,vor[i]*3) : 0); z.drawImage(r.m,0,0,e.width,e.height); y.drawImage(e,b.x*NB,b.y*NB); });
  ids.forEach((id,k) => { const r = rb[k]; if (id <= 10 ? Z[id].length >= NATUR[R.deck[id-1]].min : true) y.drawImage(r.d,r.b.x*NB,r.b.y*NB); });
  // Schatten unter der Decke
  y.strokeStyle = 'rgba(20,8,2,.17)'; y.lineWidth = ts*.46; y.stroke(p); y.save(); y.translate(0,ts*.1); y.strokeStyle = 'rgba(20,8,2,.2)'; y.lineWidth = ts*.24; y.stroke(p); y.restore(); y.restore(); x.drawImage(C1,0,0);
  // 4. Eine Kontur für alles, im Ton des Raums, den sie umschließt
  const z = C2.getContext('2d'); z.setTransform(1,0,0,1,0,0); z.globalCompositeOperation = 'source-over'; z.clearRect(0,0,W,H); z.lineJoin = 'round'; z.strokeStyle = PAL_N.l; z.lineWidth = ts*.17; z.stroke(p); z.globalCompositeOperation = 'source-atop';
  ids.forEach((id,k) => { const r = rb[k], [e,o] = mkCv(r.m.width,r.m.height); o.drawImage(r.m,0,0); o.globalCompositeOperation = 'source-in'; o.fillStyle = mixC(r.c0,'#c08a5c',.45); o.fillRect(0,0,e.width,e.height); z.drawImage(e,r.b.x*NB,r.b.y*NB,r.b.w*NB,r.b.h*NB); });
  x.drawImage(C2,0,0); x.strokeStyle = '#231108'; x.lineWidth = ts*.08; x.stroke(p); x.restore();
  // 5. Gras und Hügel: der Eingang wächst mit jedem Block Erde
  (H7() ? H7().seite[hugArt(c.qKey)] : eingangBild)(x,S,(N.hug || 0)); NEST.key = key; return NEST.cv;
}
let erdeK = '', erdeC = null;
function erdeBild(){ const k = [G.opts.seed,G.opts.mode,G.opts.level,G.biome].join(); if (k !== erdeK){ erdeK = k; earthKey = ''; const v = earthLayer({ts:NB, W:NW*NB, H:NH*NB, q:1}); const [c,x] = mkCv(v.width,v.height); x.drawImage(v,0,0); erdeC = c; wurzelnUndFunde(x); } return erdeC; }
function wurzelnUndFunde(x){   // Bögen im Boden wie in der Skizze. Wurzeln zeichnet nestFunde, weil sie weggegraben werden können
  const R = mulberry32((G.opts.seed|0)+31); x.lineCap = 'round'; x.strokeStyle = 'rgba(50,26,12,.42)'; x.lineWidth = NB*.05; for (let k=0;k<11;k++){ const a = R()*NW*NB, b = (1+R()*(NH-2))*NB, s = R() < .5 ? 1 : -1; for (let j=0;j<3;j++){ x.beginPath(); x.moveTo(a+j*NB*.22,b); x.quadraticCurveTo(a+j*NB*.22-s*NB*.13,b+NB*.35,a+j*NB*.22+s*NB*.06,b+NB*.72); x.stroke(); } }
}
function nestFunde(c,L){
  const N = c.nest, {ts,ox,oy} = L, s = ts/22; ctx.lineCap = 'round';
  for (let pass=0;pass<2;pass++){ ctx.strokeStyle = pass ? '#9a6a3c' : '#3a1f0e'; ctx.lineWidth = ts*(pass ? .13 : .23); ctx.beginPath(); for (let i=0;i<N.t.length;i++) if (N.t[i] === 4){ const a = tileC(L,i), y = (i/NW)|0; ctx.moveTo(a.x, y === 0 ? oy : a.y-ts*.5); ctx.quadraticCurveTo(a.x+ts*.25,a.y,a.x,a.y+ts*.5); } ctx.stroke(); }
  // Fundstücke bleiben unsichtbar, bis der Block weg ist
}
function renderNest(c,L,S,tt){   // Hintergrund: Himmel, Erde bis zum Bildrand, Nest
  const {ts,ox,oy,W,H} = L, bild = nestBild(c,S), him = H7() ? H7().HIMMEL[hugArt(c.qKey)] : ['#7fc4ee','#e2f3e2'], hi = S.i === 3 ? [mixC(him[0],'#a9bccb',.5),mixC(him[1],'#edf2f5',.5)] : him;
  const g = ctx.createLinearGradient(0,Math.min(0,oy-ts*4),0,oy); g.addColorStop(0,hi[0]); g.addColorStop(1,hi[1]); ctx.fillStyle = g; ctx.fillRect(0,0,VW,Math.max(0,oy+2));
  const E = erdeBild(); ctx.fillStyle = '#4a2a18'; ctx.fillRect(0,Math.max(0,oy),VW,VH);
  for (const s of [-1,1]) if (s < 0 ? ox > 0 : ox+W < VW){ ctx.save(); ctx.translate(s < 0 ? ox : ox+W*2,oy); ctx.scale(-1,1); if (s < 0) ctx.drawImage(E,0,0,W,H); else ctx.drawImage(E,0,0,W,H); ctx.restore(); }   // außerhalb des Grabbereichs: dieselbe Erde gespiegelt, abgedunkelt
  if (oy+H < VH){ ctx.save(); ctx.translate(0,oy+H*2); ctx.scale(1,-1); ctx.drawImage(E,ox,0,W,H); ctx.restore(); }
  const sch = (x0,y0,x1,y1,x,y,w,h) => { const q = ctx.createLinearGradient(x0,y0,x1,y1); q.addColorStop(0,'rgba(24,10,4,0)'); q.addColorStop(1,'rgba(24,10,4,.46)'); ctx.fillStyle = q; ctx.fillRect(x,y,w,h); }, wr = ox+W, br = Math.round(W*.3), bq = Math.round(bild.width*.3), oh = NO*NB+5;   // weicher Übergang, die Wiese läuft weiter
  if (ox > 0) sch(ox,0,ox-ts*1.1,0,0,oy,ox,VH); if (wr < VW) sch(wr,0,wr+ts*1.1,0,wr,oy,VW-wr,VH); if (oy+H < VH) sch(0,oy+H,0,oy+H+ts*1.1,0,oy+H,VW,VH);
  for (let k=0;ox-k*br > 0;k++){ ctx.save(); if (k%2){ ctx.drawImage(bild,0,0,bq,oh,ox-(k+1)*br,oy-NO*ts,br+1,oh*ts/NB); } else { ctx.translate(ox-k*br+1,0); ctx.scale(-1,1); ctx.drawImage(bild,0,0,bq,oh,0,oy-NO*ts,br+1,oh*ts/NB); } ctx.restore(); }
  for (let k=0;wr+k*br < VW;k++){ ctx.save(); const X = bild.width-bq; if (k%2){ ctx.drawImage(bild,X,0,bq,oh,wr+k*br-1,oy-NO*ts,br+1,oh*ts/NB); } else { ctx.translate(wr+(k+1)*br,0); ctx.scale(-1,1); ctx.drawImage(bild,X,0,bq,oh,0,oy-NO*ts,br+1,oh*ts/NB); } ctx.restore(); }
  ctx.drawImage(bild,ox,oy-NO*ts,W,H+NO*ts); nestFunde(c,L);
}
function rasterZeigen(c,L,tt){   // Schaufel: Raster in der Erde, markierte Blöcke gelb. Hammer: Raster auf der freien Fläche
  const N = c.nest, {ts,ox,oy} = L, r = ts*.16, bau = rtool.k === 'bau', kasten = (i,e=1.5) => ctx.roundRect(ox+(i%NW)*ts+e,oy+((i/NW)|0)*ts+e,ts-2*e,ts-2*e,r);
  if (rtool.k === 'dig' || rtool.k === 'fill' || bau){ ctx.beginPath(); for (let i=0;i<N.t.length;i++) if (bau ? !N.rv[i] && frei(c,i) : rtool.k === 'fill' ? N.t[i] === 0 && !N.rv[i] : diggable(N.t[i])) kasten(i); if (bau){ ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fill(); } ctx.strokeStyle = bau ? 'rgba(255,255,255,.85)' : 'rgba(255,226,170,.36)'; ctx.lineWidth = bau ? 2 : 1.3; ctx.stroke(); }
  for (const [v,f,s] of [[1,'rgba(214,158,40,.72)','#ffe089'],[2,'rgba(90,150,215,.5)','#a9d6ff']]){ ctx.beginPath(); let n = 0; for (let i=0;i<N.mk.length;i++) if (N.mk[i] === v){ kasten(i,2); n++; } if (n){ ctx.fillStyle = f; ctx.fill(); ctx.strokeStyle = s; ctx.lineWidth = 2.2; ctx.stroke(); } }
  for (const k in N.pr){ const i = +k, a = tileC(L,i); if (N.t[i]){ const q = Math.min(1,N.pr[i]/RWORK[N.t[i]]); ctx.fillStyle = '#5e3a22'; ctx.beginPath(); ctx.arc(a.x,a.y,ts*.46*q,0,6.283); ctx.fill(); } }
  // geplante, noch nicht gebaute Blöcke: gestrichelt in der Farbe der Zone, füllt sich beim Bauen von unten
  for (let i=0;i<N.rv.length;i++) if (N.rv[i] && !N.fit[i]){ const id = N.rv[i], col = id === LAGER ? '#8fd0ff' : id === BRUT ? '#ffb0dc' : rcol[id-1], q = Math.min(1,(N.pr[i] || 0)/BAU.zeit), x = ox+(i%NW)*ts, y = oy+((i/NW)|0)*ts; ctx.save(); ctx.beginPath(); kasten(i,2); ctx.fillStyle = alphaC(col,.2); ctx.fill(); if (q){ ctx.clip(); ctx.fillStyle = alphaC(col,.6); ctx.fillRect(x,y+ts*(1-q),ts,ts*q); ctx.restore(); ctx.save(); } ctx.beginPath(); kasten(i,2); ctx.setLineDash([ts*.2,ts*.14]); ctx.lineDashOffset = -tt*8; ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.stroke(); ctx.restore(); }
}
function koenigin(c,L,tt){   // Seitenansicht, atmet leicht und wird mit jeder Stufe größer
  const q = c.chambers[0], {ts,ox,oy} = L, st = qSt(c), b = koenBild(c.qKey,st,620,c.qe), w = ts*(1.95+st*.13), h = w*b.height/b.width, x = ox+(q.gx+1)*ts, y = oy+(q.gy+1.6)*ts, at = 1+.012*Math.sin(tt*2), neu = G.t-(c.rev.qstT ?? -99);
  if (neu < 3){ const k = 1-neu/3, g = ctx.createRadialGradient(x,y-h*.4,0,x,y-h*.4,ts*2.2); g.addColorStop(0,alphaC(QUEENS[c.qKey].c,.8*k)); g.addColorStop(1,alphaC(QUEENS[c.qKey].c,0)); ctx.fillStyle = g; ctx.fillRect(x-ts*2.2,y-h*.4-ts*2.2,ts*4.4,ts*4.4); }
  ctx.save(); ctx.translate(x,y); ctx.scale(1/at,at); ctx.drawImage(b,-w*268/620,-h*388/430,w,h); ctx.restore();
  if (c.hp < c.maxHp) bar(x,y-h*.98,ts*1.4,c.hp/c.maxHp,'#8fd16a');
}
function brutZeichnen(b,x,y,r,tt,k){   // Ei liegt am Boden, Larve wird gefüttert, Puppe im Kokon
  ctx.save(); ctx.translate(x,y);
  if (b.t < .3){ ctx.restore(); sorte('egg',x,y-r*.5,r*.62); return; }
  ctx.lineWidth = Math.max(1,r*.14);
  if (b.t < .7){ const w = r*(.75+(b.t-.3)*1.3); ctx.rotate(Math.sin(tt*2+k)*.12); oval(ctx,0,-w*.5,w,w*.56,0,b.hungry ? '#d8bd84' : '#fff0cf','#5a3414'); ctx.strokeStyle = 'rgba(150,110,60,.55)'; ctx.lineWidth = Math.max(.8,r*.08); for (const q of [-.5,-.15,.2]){ ctx.beginPath(); ctx.ellipse(q*w,-w*.5,w*.1,w*.48,0,-1.57,1.57); ctx.stroke(); } oval(ctx,w*.72,-w*.55,w*.13,w*.13,0,'#5a3414'); }
  else { oval(ctx,0,-r*.62,r*1.15,r*.62,-.08,'#dcb77e','#5a3414'); ctx.strokeStyle = 'rgba(110,70,30,.5)'; ctx.lineWidth = Math.max(.8,r*.07); for (const q of [-.5,0,.5]){ ctx.beginPath(); ctx.moveTo(q*r-r*.2,-r*1.05); ctx.quadraticCurveTo(q*r+r*.15,-r*.6,q*r-r*.05,-r*.16); ctx.stroke(); } }
  ctx.restore();
}
const nText = (t,x,y,s,col) => { ctx.font = `700 ${s}px "Fredoka", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = s*.28; ctx.strokeStyle = 'rgba(28,13,5,.92)'; ctx.strokeText(t,x,y); ctx.fillStyle = col; ctx.fillText(t,x,y); };

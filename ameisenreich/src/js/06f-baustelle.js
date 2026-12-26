// ---------- Baustelle: jede Arbeiterin knetet ihren eigenen Futterklumpen in den Boden, daraus wächst der Raum ----------
// Vorlage: tools/entwurf-bau/massieren.js, Art 1. Ein Block = BAU.futter Klumpen. N.kl[Block] = [{x,y,v,a,art,s,…}]: v 0 = frisch hingelegt, 1 = ganz im Boden.
// N.kl ist nur Anzeige: Der Spielstand speichert N.pr, daraus entstehen die Klumpen beim Laden neu.
const KB = 84, KBR = .86, KST = 30;   // Pixel je Block, halbe Bildbreite in Blöcken, Knetschritte je Klumpen
const kEin = (a,b,v) => { v = Math.max(0,Math.min(1,(v-a)/(b-a))); return v*v*(3-2*v); };
function klNeu(i,n,v,a,art,g){ const h = k => hash2(i,n*7+k,61), q = hash2(i,5,61)*6.283+n*2.094+(h(2)-.5)*.5; return {x:Math.cos(q)*(.26+.05*h(3)), y:Math.sin(q)*(.25+.05*h(4)), n, v, a, art, c:art === 'leaf' ? GOLD[(g ?? (h(5)*4|0))%4] : KLUMP[art] || KLUMP.crumb, s:i*3+n, st:-1}; }
function bauKl(c,i){   // Klumpen eines Blocks; passen sie nicht zum Baustand (geladener Spielstand), werden sie daraus neu gelegt
  const N = c.nest, A = N.kl || (N.kl = {}), T = Math.min(BAU.futter,(N.pr[i] || 0)/BAU.zeit*BAU.futter); let K = A[i];
  if (!K || Math.abs(K.reduce((s,k) => s+k.v,0)-T) > .3){ K = A[i] = []; for (let n=0;n<BAU.futter && T-n > .001;n++) K.push(klNeu(i,n,Math.min(1,T-n),null,mixArt(c.rev,i*5+n))); }
  return K; }
function bauKnet(c,i,a,f){   // aus der Rechnung: a hat f Futter in den Block geknetet
  const K = bauKl(c,i), J = a.job, um = q => { for (const k of K) if (f > 0 && k.v < 1 && q(k)){ const u = Math.min(f,1-k.v); k.v = k.v+u > .9999 ? 1 : k.v+u; f -= u; } };
  if (!J.kl){ J.kl = 1; let n = Math.round(J.n); const art = mixArt(c.rev,a.no); for (const k of K) if (n && k.a === null && k.v < 1){ k.a = a.no; n--; }   // angefangene Klumpen zuerst, dann die mitgebrachten hinlegen
    for (let m=0;m<BAU.futter && n;m++) if (!K.some(k => k.n === m)){ K.push(klNeu(i,m,0,a.no,art,a.no)); n--; } }
  um(k => k.a === a.no); um(k => k.a === null); um(() => true); }
const klMein = (c,a) => { const K = a.job && a.job.k === 'bauen' && a.job.kl && c.nest.kl && c.nest.kl[a.job.i]; return K ? K.find(k => k.a === a.no && k.v < 1) || K.filter(k => k.a === a.no).pop() : null; };
function bauPlatz(c,a,len){   // Stand der Arbeiterin an ihrem Klumpen, Kopf darüber: Platz im Block und Blickrichtung. Sie wählt die Seite, an der sie niemandem im Weg steht
  const k = klMein(c,a), i = a.job && a.job.i; if (!k) return null; const X = i%NW+.5, Y = ((i/NW)|0)+.5;
  if (k.w === undefined || k.wa !== a.no){ const da = (x,y) => { const u = Math.floor(x), v = Math.floor(y); return inNest(u,v) && c.nest.t[nIdx(u,v)] === 0; }, L = [], M = []; for (const o of c.ants) if (o !== a && o.bw && o.job && o.job.k === 'bauen') for (const r of [.02,.4,.78]) L.push([o.bw[0]+Math.cos(o.bw[2])*o.bw[3]*(.4-r),o.bw[1]+Math.sin(o.bw[2])*o.bw[3]*(.4-r),o.bw[3]]);
    for (const j in c.nest.kl) for (const q of c.nest.kl[j]) if (q !== k && q.v < .6) M.push([j%NW+.5+q.x,((j/NW)|0)+.5+q.y]);
    let b = 1e9; for (let n=0;n<16;n++){ const w = n*.3927+k.s*.7, u = Math.cos(w), v = Math.sin(w); let p = hash2(k.s,n,5)*.1+(u*k.x+v*k.y)*.9; for (const r of [.08,.4,.72]){ const x = X+k.x-u*len*r, y = Y+k.y-v*len*r; if (r > .1 && !da(x-u*len*.14,y-v*len*.14)) p += .9; for (const [ox,oy,l] of L) p += Math.max(0,(len+l)*.2-Math.hypot(ox-x,oy-y))*4; for (const [ox,oy] of M) p += Math.max(0,.3-Math.hypot(ox-x,oy-y))*1.6; } if (p < b){ b = p; k.w = w; } } k.wa = a.no; }
  const x = k.x-Math.cos(k.w)*len*.4, y = k.y-Math.sin(k.w)*len*.4; a.bw = [X+x,Y+y,k.w,len]; return {x,y,w:k.w,k}; }

function klPfad(k,i){   // Umriss in Blöcken um die Mitte: erst rund und dick, dann breit, zuletzt füllt er seinen Teil des Blocks
  const p = new Path2D(), n = 30, P = [], h = m => hash2(k.s,m,77), v = k.v, r0 = .15+.27*kEin(0,.7,v), g = kEin(.42,.95,v), ax = h(1)*3.14, st = .1+.14*h(2);
  for (let j=0;j<n;j++){ const w = j/n*6.283, u = Math.cos(w), q = Math.sin(w), z = (.05+.05*v)*Math.sin(w*3+h(3)*6)+.045*Math.sin(w*5+h(4)*6)+.03*Math.sin(w*8+h(5)*6), e = r0*(1+z+st*Math.cos(2*(w-ax)));
    const a = Math.min(u > 0 ? (.5-k.x)/u : u < 0 ? (-.5-k.x)/u : 9, q > 0 ? (.5-k.y)/q : q < 0 ? (-.5-k.y)/q : 9), f = Math.min(.68,Math.max(.32,a+.07+.07*Math.sin(w*4+h(6)*6)+.055*Math.sin(w*7+h(7)*6)+.03*Math.sin(w*13+h(8)*6)))*(1+z*.5), r = e+(f-e)*g; P.push([u*r,q*r]); }
  P.forEach((a,j) => { const b = P[(j+1)%n], m = [(a[0]+b[0])/2,(a[1]+b[1])/2]; if (!j){ const z = P[n-1]; p.moveTo((z[0]+a[0])/2,(z[1]+a[1])/2); } p.quadraticCurveTo(a[0],a[1],m[0],m[1]); }); p.closePath(); return p; }
function falte(x,a,b,l,w,d){   // Tuschestrich, in der Mitte dick, an den Enden spitz
  x.save(); x.translate(a,b); x.rotate(w); x.beginPath(); x.moveTo(-l,0); x.quadraticCurveTo(0,l*.62,l,-l*.08); x.quadraticCurveTo(0,l*.62-d,-l,0); x.fill(); x.restore(); }
function klBild(c,i,k,r){   // drei kleine Bilder je Klumpen: R Tuscherand mit Schatten, T Teig, B der fertige Raum darunter. Neu gemalt nur bei jedem Knetschritt
  const N = c.nest, st = Math.round(k.v*KST), key = st+'|'+N.ver+'|'+(r ? r.key : ''); if (k.key === key) return k; k.key = key; const S = Math.round(KB*KBR*2), v = k.v, h = m => hash2(k.s,m,91), neu = o => { if (!o){ o = mkCv(S,S); } const x = o[1]; x.setTransform(1,0,0,1,0,0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0,0,S,S); x.setTransform(KB,0,0,KB,S/2,S/2); x.lineJoin = x.lineCap = 'round'; return o; };
  const X = i%NW+.5+k.x, Y = ((i/NW)|0)+.5+k.y, p = klPfad(k,i), hoch = 1-kEin(.05,.75,v), duenn = 1-kEin(.42,.66,v);
  let wand = false; for (let b=-1;b<2;b++) for (let a=-1;a<2;a++){ const u = i%NW+a, q = ((i/NW)|0)+b; if (!inNest(u,q) || N.t[nIdx(u,q)] !== 0) wand = true; }
  const nest = (x,rand) => { if (!wand || !NEST.p) return; x.save(); x.scale(1/NB,1/NB); x.translate(-X*NB,-Y*NB); x.globalCompositeOperation = 'destination-in'; x.fillStyle = '#000'; x.fill(NEST.p); if (rand){ x.globalCompositeOperation = 'destination-out'; x.lineWidth = NB*.09; x.stroke(NEST.p); } x.restore(); };
  if (v < 1){
    const x = (k.R = neu(k.R))[1]; if (hoch > .02){ x.fillStyle = 'rgba(48,18,5,.34)'; x.save(); x.translate(.07*hoch,.1*hoch); x.fill(p); x.restore(); }
    if (duenn > .03){ x.fillStyle = x.strokeStyle = '#351505'; x.lineWidth = (.045+.02*h(6))*duenn; x.stroke(p); x.save(); x.translate((.012+.014*h(7))*duenn,.026*duenn); x.stroke(p); x.restore(); } nest(x);
    const y = (k.T = neu(k.T))[1], c0 = mixC(k.c,'#a8683a',.62*kEin(.2,.9,v)), du = mixC(c0,'#5e2a10',.34); y.save(); y.clip(p); y.fillStyle = du; y.fillRect(-1,-1,2,2); y.save(); y.translate(-.03-.035*hoch,-.035-.05*hoch); y.fillStyle = c0; y.fill(p); y.restore();   // ein harter Schatten unten rechts
    const r0 = .15+.27*kEin(0,.7,v), m = v < .04 ? 2 : 3+(h(8)*3|0); y.fillStyle = mixC(c0,'#3a1405',.6); for (let j=0;j<m;j++){ const w = j*2.4+h(9)*6, d = r0*(j ? .35+.35*h(20+j) : .1); falte(y,Math.cos(w)*d,Math.sin(w)*d,r0*(.2+.18*h(30+j)),w+1.2+h(40+j),r0*.13); }   // Knetfalten
    // Der Teig zieht ein: Er wird vom Rand her in den Boden gerieben, übrig bleiben wenige Flecken mit fester Kante, die kleiner werden (kein Netz, keine Risse)
    if (v > .45){ const f = kEin(.4,1,v), a0 = h(10)*6.283, L = []; for (let j=0;j<4;j++){ const w = a0+j*2.3, d = j ? .2+.13*h(50+j) : .06, s = j ? (.26+.06*h(60+j))*(1-f*(1+.35*h(70+j))) : .86*(1-f*.97)*(1-.35*f); if (s > .015) L.push([Math.cos(w)*d,Math.sin(w)*d,s,j]); }
      const fl = d => { y.beginPath(); for (const [a,b,s,j] of L) for (let n=0;n<=18;n++){ const w = n/18*6.283, q = (s+d)*(1+.13*Math.sin(w*2+j+a0)+.09*Math.sin(w*3+j*2)+.06*Math.sin(w*5+a0*3)); y[n ? 'lineTo' : 'moveTo'](a+Math.cos(w)*q,b+Math.sin(w)*q*.86); } y.fill('nonzero'); };
      y.globalCompositeOperation = 'destination-in'; y.fillStyle = '#000'; fl(0); y.globalCompositeOperation = 'source-atop'; y.save(); y.globalCompositeOperation = 'destination-over'; y.translate(.02*(1-f),.026*(1-f)); y.fillStyle = du; fl(.004); y.restore(); }
    y.restore(); nest(y);
  } else { k.R = k.T = null; }
  if (v > .38 && r){ const z = (k.B = neu(k.B))[1]; z.fillStyle = '#000'; z.fill(p); z.globalCompositeOperation = 'source-in'; z.drawImage(r.t,r.b.x-X,r.b.y-Y,r.b.w,r.b.h); z.globalCompositeOperation = 'source-over'; nest(z,true); } else k.B = null;
  return k; }
const klRaum = (c,i,k) => k.v > .38 ? raumBild(c,c.nest.rv[i]) : null;
function klMalen(x,c,D,ox,oy,ts){   // alle Klumpen: erst neuer Boden, dann alle Ränder, dann aller Teig. So verschmelzen Nachbarn zu einer Masse ohne Naht
  const w = KBR*2*ts, L = []; for (const i in c.nest.kl){ const X = ox+(i%NW+.5)*ts, Y = oy+(((i/NW)|0)+.5)*ts; for (const k of c.nest.kl[i]) L.push([klBild(c,+i,k,klRaum(c,+i,k)),X+k.x*ts,Y+k.y*ts,D && D[k.a] && D[k.a].k === k ? D[k.a] : null]); }
  for (const [k,X,Y] of L) if (k.B) x.drawImage(k.B[0],X-w/2,Y-w/2,w,w);
  for (const q of ['R','T']) for (const [k,X,Y,d] of L) if (k[q]){ if (!d || d.dr < .02){ x.drawImage(k[q][0],X-w/2,Y-w/2,w,w); continue; } const g = 1-kEin(.5,1,k.v)*.7, e = .1*ts*d.dr*g; x.save(); x.translate(X+Math.cos(d.w)*e*.35,Y+Math.sin(d.w)*e*.35); x.rotate(d.w); x.scale(1-.17*d.dr*g,1+.12*d.dr*g); x.rotate(-d.w); x.drawImage(k[q][0],-w/2,-w/2,w,w); x.restore(); }   // unter dem Druck gibt der Klumpen nach: kürzer in Druckrichtung, dafür breiter
  for (const [k,X,Y,d] of L) if (d && d.dr > .25 && k.v < .8){ x.save(); x.translate(X,Y); x.scale(ts,ts); x.fillStyle = mixC(k.c,'#3a1405',.62); for (const s of [-1,1]) falte(x,Math.cos(d.w+s*.85)*.12,Math.sin(d.w+s*.85)*.12,.05+.025*d.dr,d.w+1.57+s*.3,.035*d.dr); x.restore(); } }   // Abdrücke der Vorderbeine

const knetDruck = a => Math.pow(Math.max(0,Math.sin(((performance.now()/700+(a.no || 0)*.13)%1)*6.283)),.7);   // im Takt der Bewegung „grab“ aus twAkt
const RITZ = {key:'', cv:null}, BFOTO = [];
function bauRitz(c,ox,oy,ts){   // geplanter Platz, noch ohne Futter: eine feine, von Hand in den Sand gezogene Linie um die ganze Fläche
  const N = c.nest, l = []; for (let i=0;i<N.rv.length;i++) if (N.rv[i] && !N.fit[i] && N.t[i] === 0) l.push(i); if (!l.length) return; const key = NEST.key+'|'+l.join(), X = l.map(i => i%NW), Y = l.map(i => (i/NW)|0), bx = Math.min(...X)-1, by = Math.min(...Y)-1, W = Math.max(...X)+2-bx, H = Math.max(...Y)+2-by;
  if (RITZ.key !== key){ RITZ.key = key; const [v,x] = mkCv(W*NB,H*NB), S = new Set(l), p = fieldPath((a,b) => inNest(a,b) && S.has(nIdx(a,b)),NB,.5); x.translate(-bx*NB,-by*NB); x.lineJoin = x.lineCap = 'round'; for (const [f,w,d] of [['rgba(255,226,178,.5)',.05,.035],['rgba(86,42,16,.75)',.034,0],['rgba(86,42,16,.75)',.034,.014]]){ x.strokeStyle = f; x.lineWidth = NB*w; x.save(); x.translate(NB*d*.6,NB*d); x.stroke(p); x.restore(); }
    x.globalCompositeOperation = 'destination-out'; for (let n=0;n<W*H*2;n++) oval(x,(bx+hash2(n,bx,31)*W)*NB,(by+hash2(n,by,32)*H)*NB,NB*(.03+.07*hash2(n,1,33)),NB*.05,n,'#000');   // hier und da rieselt Sand hinein
    if (NEST.p){ x.globalCompositeOperation = 'destination-in'; x.fill(NEST.p); x.globalCompositeOperation = 'destination-out'; x.lineWidth = NB*.24; x.stroke(NEST.p); } RITZ.cv = v; }
  ctx.drawImage(RITZ.cv,ox+bx*ts,oy+by*ts,W*ts,H*ts); }
function bauFoto(c){   // kurz bevor das Nest mit einem fertigen Block neu gemalt wird: altes Bild samt Klumpen merken, es blendet gleich weich aus
  const N = c.nest; if (!N.kl || !NEST.cv || !NEST.key) return; const Z = new Set(); for (const i in N.kl) if (N.fit[i] && N.rv[i]) Z.add(N.rv[i]);
  for (const id of Z){ const l = []; for (let i=0;i<N.rv.length;i++) if (N.rv[i] === id) l.push(i); const X = l.map(i => i%NW), Y = l.map(i => (i/NW)|0), bx = Math.max(0,Math.min(...X)-1), by = Math.max(0,Math.min(...Y)-1), W = Math.min(NW,Math.max(...X)+2)-bx, H = Math.min(NH,Math.max(...Y)+2)-by, [v,x] = mkCv(W*NB,H*NB);
    x.drawImage(NEST.cv,-bx*NB,-(by+NO)*NB); for (const i in N.kl) if (N.fit[i]) for (const k of N.kl[i]) k.v = 1; klMalen(x,c,null,-bx*NB,-by*NB,NB); const alt = BFOTO.findIndex(f => f.id === id && f.N === N); if (alt >= 0){ const f = BFOTO.splice(alt,1)[0]; x.globalAlpha = fotoA(f); x.drawImage(f.cv,(f.bx-bx)*NB,(f.by-by)*NB); }
    BFOTO.push({id, N, cv:v, bx, by, W, H, t:performance.now(), oben:l.filter(i => N.fit[i]).length < 2}); } }
const fotoA = f => 1-kEin(0,1100,performance.now()-f.t);
function bauWeich(c,ox,oy,ts,oben){ for (let j=BFOTO.length-1;j>=0;j--){ const f = BFOTO[j], a = fotoA(f); if (a <= 0 || f.N !== c.nest){ BFOTO.splice(j,1); continue; } if (f.oben !== oben) continue; ctx.save(); ctx.globalAlpha = a; ctx.drawImage(f.cv,ox+f.bx*ts,oy+f.by*ts,f.W*ts,f.H*ts); ctx.restore(); } }
function baustellen(c,L){
  const N = c.nest, {ts,ox,oy} = L, K = N.kl || (N.kl = {}), D = {}, an = {};
  for (const a of c.ants) if (a.job && a.job.k === 'bauen' && a.job.kl && !a.dead && a.inn){ an[a.no] = a.job.i; const k = a.workT !== undefined && G.t-a.workT < .2 && klMein(c,a); if (k) D[a.no] = {k, w:k.w ?? 0, dr:knetDruck(a)}; } else a.bw = null;
  for (const i in N.pr) if (N.rv[i] && !N.fit[i] && N.t[i] === 0) bauKl(c,+i);
  for (const i in K){ if (!N.rv[i] || N.fit[i] || N.t[i] !== 0){ delete K[i]; continue; } K[i] = K[i].filter(k => { if (k.a !== null && an[k.a] !== +i){ k.a = null; if (k.v > .97) k.v = 1; } return k.v > 0 || k.a !== null; }); if (!K[i].length) delete K[i]; }   // geht eine weg, nimmt sie ungeknetetes Futter wieder mit
  bauRitz(c,ox,oy,ts); klMalen(ctx,c,D,ox,oy,ts); }

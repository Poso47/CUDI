// ---------- Unendlichkeit: jeder Spieler bekommt eine zufällige Welt ohne Rand und ohne Zeitlimit ----------
// Die Welt entsteht ganz aus ihrer Nummer. Gespeichert werden nur Nummer, frühere Völker und der laufende Stand
const EL = {ab:10, C:800, jz:240, key:'ameisenreich.endlos.v2', wkey:'ameisenreich.endlos.welt2', bkey:'ameisenreich.endlos.bild', w:null};   // jz: nach so vielen Spielsekunden werden die Feinde eine Stufe stärker
const elAn = () => !!(G && G.opts.mode === 'endlos'), elFrei = () => cards.won >= EL.ab, elJahr = t => Math.floor(t/(SEASON_LEN*4))+1, elZeit = t => 'Jahr '+elJahr(t)+', '+SEASONS[Math.floor(t/SEASON_LEN)%4].n;
const elBasis = won => Math.max(3,Math.min(30,Math.round(won*.5))), elStufe = (o,t) => Math.min(49,o.won+3,o.basis+Math.floor(t/EL.jz)), elAlt = () => { const w = store.get(EL.wkey); return w && w.nr && Array.isArray(w.alt) ? w : null; };
SIZES.welt = {w:EL.C*5, h:EL.C*5};   // so groß beginnt das Spielfeld um den Hügel, es wächst mit
function elWelt(nr){ if (EL.w && EL.w.nr === nr) return EL.w; return EL.w = UWELT.welt(nr); }
const ELN = {forest:[['Tiefer','Wald'],['Grüne','Lichtung']], herbst:[['Goldener','Hain'],['Rotes','Tal']], baum:[['Alte','Wurzel'],['Stiller','Riese']], meadow:[['Bunte','Au'],['Heller','Anger']], swamp:[['Trübes','Moor'],['Nasse','Senke']], jungle:[['Dichtes','Dickicht'],['Wilder','Garten']], frost:[['Weiße','Weite'],['Kalter','Kamm']], desert:[['Heiße','Dünen'],['Stiller','Sand']], volcano:[['Schwarzer','Hang'],['Dunkle','Asche']], cave:[['Blaue','Kluft'],['Heimlicher','Schlund']], fluss:[['Breites','Ufer'],['Junger','Fluss']]};
const elName = (nr,b) => (ELN[b] || ELN.forest)[nr%2].join(' ');
// ---- Regeln der Runde: dieselben Angriffe wie in der Geschichte, nur ohne Ende und mit der Zeit schwerer
function elKonfig(o){
  const R = mulberry32(o.seed+5), W = []; let t = 430; for (let i=0;i<260;i++){ const l = elStufe(o,t), Q = STORY.slice(Math.max(1,l-3),l+1).flatMap(s => s.waves || []).filter(w => FAT[w.k] && FAT[w.k].ab <= l+1), w = Q[(R()*Q.length)|0] || {k:'earwig',n:4,T:0}; W.push({t, k:w.k, n:w.n*(1+.04*(elJahr(t)-1)), T:w.T || 0}); t += 150+R()*90; }
  return {story:{n:'Unendlichkeit', ants:{}, allein:1, aphids:1, waves:W, again:180, goals:[], seasons:true}, size:'welt', nests:[], seasons:true, spiders:false, firstSpider:9999, rainEvery:170, goals:[], title:'Unendlichkeit', biome:'forest'};
}
function elVorbau(g){   // das erste Feld liegt mittig um den Hügel
  const o = g.opts, w = g.uw = elWelt(o.nr); g.x0 = (Math.floor(o.hx/EL.C)-2)*EL.C; g.y0 = (Math.floor(o.hy/EL.C)-2)*EL.C; g.nassF = new Uint8Array(g.GW*g.GH); g.heimat = w.at(o.hx,o.hy); g.biome = BIOMES[g.heimat] ? g.heimat : 'forest';
  w.alt = (elAlt() || {alt:[]}).alt; w.heim = [...w.alt,{x:o.hx,y:o.hy}]; w.K.clear(); w.klein.clear(); EL.bau = null; elGrund(g,g.x0,g.y0,g.W,g.H);
}
function elGrund(g,x0,y0,b,h){   // Wasser und Sperren eintragen, je vier Felder auf einmal
  for (let y=y0;y<y0+h;y+=CELL*2) for (let x=x0;x<x0+b;x+=CELL*2){ const o = g.uw.hart(x+CELL,y+CELL) ? 1 : 0, n = !o && g.uw.nass(x+CELL,y+CELL,2) ? 1 : 0; if (!o && !n) continue; const k = ((y-g.y0)/CELL)*g.GW+(x-g.x0)/CELL; for (const q of [k,k+1,k+g.GW,k+g.GW+1]) if (o) g.obst[q] = 1; else g.nassF[q] = 1; }
}
// Das Feld wächst: alle Raster umziehen lassen. Orte der Tiere bleiben, wie sie sind
function elFeld(x0,y0,W,H,neu){
  const g = G, a = {x:g.x0,y:g.y0,W:g.W,H:g.H,GW:g.GW,GH:g.GH,FW:g.FW,FH:g.FH}; if (x0 >= a.x && y0 >= a.y && x0+W <= a.x+a.W && y0+H <= a.y+a.H) return;
  Object.assign(g,{x0,y0,W,H,GW:W/CELL,GH:H/CELL,FW:W/FC,FH:H/FC,HW:Math.ceil(W/HC),HH:Math.ceil(H/HC)});
  const um = (A,b,h,B,z) => { const N = new A.constructor(B*(z === FC ? g.FH : g.GH)), dx = (a.x-x0)/z, dy = (a.y-y0)/z; for (let y=0;y<h;y++) N.set(A.subarray(y*b,y*b+b),(y+dy)*B+dx); return N; };
  g.fog = um(g.fog,a.FW,a.FH,g.FW,FC); g.obst = um(g.obst,a.GW,a.GH,g.GW,CELL); g.nassF = um(g.nassF,a.GW,a.GH,g.GW,CELL); for (const c of g.colonies){ c.homeP = um(c.homeP,a.GW,a.GH,g.GW,CELL); c.foodP = um(c.foodP,a.GW,a.GH,g.GW,CELL); }
  g.buckets = Array.from({length:g.HW*g.HH}, () => []); g.bugBk = null; g.zweg = {}; g.fogDirty = true; buildHash(); buildBugHash();
  for (let y=y0;y<y0+H;y+=EL.C) for (let x=x0;x<x0+W;x+=EL.C){ if (x >= a.x && x < a.x+a.W && y >= a.y && y < a.y+a.H) continue; elGrund(g,x,y,EL.C,EL.C); if (!neu) continue;
    const R = mulberry32((hash2(x,y,g.opts.seed%9973+7)*4294967295)|0); elNester(g,R,x,y,x+EL.C,y+EL.C); for (let i=0, n=1+(R()*2.2|0);i<n;i++){ const p = elPlatz(R,x,y); if (p) makeFood(p.x,p.y,i || R() > .25 ? ['berry','leaf','fruit','crumb','sugar'][R()*5|0] : 'aphid',null,R); } }
}
function elPlatz(R,x,y){ for (let i=0;i<20;i++){ const a = x+60+R()*(EL.C-120), b = y+60+R()*(EL.C-120); if (!blockedR(a,b,22) && !G.nassF[gi(a,b)]) return {x:a,y:b}; } return null; }
function elNester(g,R,x0 = g.x0,y0 = g.y0,x1 = g.x0+g.W,y1 = g.y0+g.H){   // jedes wilde Nest gehört einer Art, die dort lebt. Je weiter weg, desto stärker
  const c = g.colonies[0], l = elStufe(g.opts,g.t || 0), A = Object.keys(FAT).filter(k => INSECTS[k] && INSECTS[k].nest && k !== 'ladybug' && FAT[k].ab <= l+3), T = fnStufe(l).T;
  for (const o of g.uw.wilde(x0,y0,x1,y1)){ const d = Math.hypot(o.x-c.x,o.y-c.y); if (d < 430) continue; const nb = g.nests.filter(n => Math.hypot(n.x-o.x,n.y-o.y) < 1500), da = A.filter(k => (INSECTS[k].bio || []).includes(o.b)), zahl = k => nb.filter(n => n.k === k).length, P0 = da.length && R() < .75 ? da : A, m = Math.min(...P0.map(zahl)), P = P0.filter(k => zahl(k) === m), n = addNest(P[(R()*P.length)|0],o.x,o.y,Math.max(0,Math.min(T,Math.floor(d/650)-1)),true); if (o.b === 'cave' || o.b === 'baum') n.T = Math.min(5,n.T+1); }
  g.fnP = [...new Set(g.nests.map(n => n.k))];
}
// Wie weit das Volk ausschwärmt, wächst mit Zeit und Volk. Wer an Ufer oder Fels hängen bleibt, nimmt die Wegekarte nach Hause
const elReich = c => 1000+Math.min(9000,G.t*1.1)+c.ants.length*6;
function elLeine(a){ const c = a.c, d = Math.hypot(a.x-c.x,a.y-c.y), r = elReich(c)*(a.task === 'spaehen' ? 1 : .75); if (d > r) a.fern = 1; else if (d < r*.7) a.fern = 0; if (a.fern) steerTo(a,c.x,c.y,.3); if ((a.fern || a.state) && (a.stk > G.t-1.5 || a.fern)) a.wg = G.t+5; if (a.wg > G.t && !a.fern && !a.state) a.wg = 0; }
function elUmweg(b,p,dist){ if (INSECTS[b.k].fly) return false; const w = zWeg('nest',p.x,p.y), q = zDist(w,b.x,b.y), d = Math.hypot(p.x-b.x,p.y-b.y); if (b.stk > G.t-1) b.um = G.t+6; if (q < 0 || d < NEST_R+20 || !(b.um > G.t) && q < d*1.35+80) return false; b.via = null; if (p.rev.marsch && d < FN.fund) fnFund(p,b); b.ph += dist*.3; b.idle = false; return zSchritt(b,w,dist*(G.nassF[gi(b.x,b.y)] ? .45 : 1)); }
function elWelle(c,w){   // der Trupp kommt aus einem der nächsten Nester, gleich stark, auch wenn dort eine andere Art wohnt
  if (w.fest) return w; const d0 = zWeg('nest',c.x,c.y), N = G.nests.filter(n => !n.gone && FAT[n.k] && FAT[n.k].r !== 'fern' && (INSECTS[n.k].fly || zDist(d0,n.x,n.y) >= 0)).sort((a,b) => Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y)).slice(0,3); if (!N.length || N.some(n => n.k === w.k)) return w;
  const k = N[(rnd()*N.length)|0].k, n = Math.max(1,Math.min(faGrenze(k,G.opts.level),Math.round(w.n*faWert(w.k,w.T)/faWert(k,w.T)))); return {...w,k,n};
}
function elTakt(){
  const g = G; if (g.steps%60) return; const c = g.colonies[0], l = elStufe(g.opts,g.t); g.opts.level = l; const j = elJahr(g.t); if (g.elJ && j > g.elJ){ toast('Jahr '+j+' beginnt. Die Welt da draußen wird rauer.','rain'); const w = elAlt(); if (w && j > (w.best || 0)){ w.best = j; store.set(EL.wkey,w); } } g.elJ = j;
  const A = c.ants.filter(a => !a.inn && !a.dead), C = EL.C, r = 480; let x0 = g.x0, y0 = g.y0, x1 = x0+g.W, y1 = y0+g.H; for (const a of A){ if (a.x-r < x0) x0 -= C; if (a.y-r < y0) y0 -= C; if (a.x+r > x1) x1 += C; if (a.y+r > y1) y1 += C; } elFeld(x0,y0,x1-x0,y1-y0,true);
  for (const n of g.nests) n.ruht = Math.hypot(n.x-c.x,n.y-c.y) > 1300 && !A.some(a => Math.abs(a.x-n.x) < 560 && Math.abs(a.y-n.y) < 560);
}
// ---- Boden: Kacheln entstehen erst, wenn dort etwas zu sehen ist, in kleinen Schritten je Bild
function elBoden(g){ g.bg = {scl:UWELT_S}; g.glows = []; const w = g.uw; if (!w.K.size) for (const [i,j] of elSicht(4)) elKachel(i,j,1e9); }
const UWELT_S = 1.25, elNr = (i,j) => i+','+j, elSicht = rand => { const z = cam.z, C = EL.C, L = [], mx = (cam.x+VW/z/2)/C, my = (cam.y+VH/z/2)/C; for (let j=Math.floor((cam.y-rand)/C);j<=Math.floor((cam.y+VH/z+rand)/C);j++) for (let i=Math.floor((cam.x-rand)/C);i<=Math.floor((cam.x+VW/z+rand)/C);i++) if (elHell(i,j)) L.push([i,j]); return L.sort((a,b) => Math.hypot(a[0]+.5-mx,a[1]+.5-my)-Math.hypot(b[0]+.5-mx,b[1]+.5-my)); };
function elHell(i,j){ const g = G; if (g.fogDirty || !g.hell){ g.hell = new Set(); const n = EL.C/FC; for (let y=0;y<g.FH;y++) for (let x=0;x<g.FW;x++) if (g.fog[y*g.FW+x]){ const X = x+g.x0/FC, Y = y+g.y0/FC; for (const u of [-2,2]) for (const v of [-2,2]) g.hell.add(elNr(Math.floor((X+u)/n),Math.floor((Y+v)/n))); } if (g.fogDirty){ g.fogDirty = false; g.elN = 1; } } return g.hell.has(elNr(i,j)); }
function elKachel(i,j,ms){   // zeichnet höchstens ms Millisekunden lang weiter
  const w = G.uw, k = elNr(i,j); if (w.K.has(k)) return true; if (!EL.bau || EL.bau.k !== k) EL.bau = {k,m:w.male(i,j)}; const t = performance.now(); let q; do q = EL.bau.m.next(); while (!q.done && performance.now()-t < ms); if (!q.done) return false;
  w.K.set(k,q.value); EL.bau = null; const [c,x] = mkCv(220,220); x.imageSmoothingQuality = 'high'; x.drawImage(q.value,0,0,1000,1000,0,0,220,220); w.klein.set(k,c); return true;
}
function elLand(){
  const w = G.uw, C = EL.C, V = elSicht(4), fehlt = V.find(([i,j]) => !w.K.has(elNr(i,j))); ctx.fillStyle = '#4b2d1f'; ctx.fillRect(cam.x-60,cam.y-60,VW/cam.z+120,VH/cam.z+120);
  if (EL.bau && w.K.size < 24 && !(fehlt && EL.bau.k !== elNr(...fehlt))) elKachel(...EL.bau.k.split(',').map(Number),fehlt ? 12 : 5); else if (fehlt) elKachel(...fehlt,12); else { const n = elSicht(500).find(([i,j]) => !w.K.has(elNr(i,j))) || [...G.hell].filter(k => !w.klein.has(k)).slice(0,1).map(k => k.split(',').map(Number))[0]; if (n) elKachel(...n,5); }
  for (const [i,j] of V){ const k = elNr(i,j), c = w.K.get(k) || w.klein.get(k); if (c) ctx.drawImage(c,i*C,j*C,c.width > 220 ? C+2 : C,c.width > 220 ? C+2 : C); if (w.K.has(k)){ w.K.delete(k); w.K.set(k,c); } }
  for (const k of w.K.keys()){ if (w.K.size <= Math.max(9,V.length+4)) break; w.K.delete(k); }
}
// ---- Kamera: so weit, wie das Volk die Welt kennt
function elKamera(){
  const g = G; cam.z = Math.max(VW/2300,VH/1700,.4,Math.min(3,cam.z)); if (!g.rand || g.randT !== g.steps && g.steps%30 === 0 || g.randW !== g.W+g.x0+g.H+g.y0){ g.randT = g.steps; g.randW = g.W+g.x0+g.H+g.y0; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let y=0;y<g.FH;y++) for (let x=0;x<g.FW;x++) if (g.fog[y*g.FW+x]){ if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; } g.rand = c < a ? null : [g.x0+a*FC-160,g.y0+b*FC-160,g.x0+c*FC+200,g.y0+d*FC+200]; }
  const [a,b,c,d] = g.rand || [g.opts.hx-300,g.opts.hy-300,g.opts.hx+300,g.opts.hy+300], w = VW/cam.z, h = VH/cam.z; cam.x = w >= c-a ? (a+c-w)/2 : Math.max(a,Math.min(c-w,cam.x)); cam.y = h >= d-b ? (b+d-h)/2 : Math.max(b,Math.min(d-h,cam.y));
}
// ---- Kleine Karte: die Umgebung der Kamera. Ist der Hügel weiter weg, sitzt die Krone am Rand und zeigt die Richtung
const elAus = () => { const w = 2400, h = w*mini.height/mini.width; return {w, h, x:cam.x+VW/cam.z/2-w/2, y:cam.y+VH/cam.z/2-h/2}; };
function elKarte(x,A,s){   // Land und Dunkel eines Ausschnitts, auch für das Bild auf der Seite
  const g = G, w = g.uw, C = EL.C, wB = A.w*s, hB = A.h*s; x.fillStyle = '#4b2d1f'; x.fillRect(0,0,wB,hB); x.imageSmoothingEnabled = true; for (let j=Math.floor(A.y/C);j<=Math.floor((A.y+A.h)/C);j++) for (let i=Math.floor(A.x/C);i<=Math.floor((A.x+A.w)/C);i++){ const c = s > .2 && w.K.get(elNr(i,j)) || w.klein.get(elNr(i,j)); if (c) x.drawImage(c,(i*C-A.x)*s,(j*C-A.y)*s,C*s+1,C*s+1); }
  const a = Math.floor((A.x-g.x0)/FC)-1, b = Math.floor((A.y-g.y0)/FC)-1, n = Math.ceil(A.w/FC)+3, m = Math.ceil(A.h/FC)+3; if (!EL.nb || EL.nb.width !== n || EL.nb.height !== m) EL.nb = mkCv(n,m)[0]; const y = EL.nb.getContext('2d'), I = y.createImageData(n,m); for (let v=0;v<m;v++) for (let u=0;u<n;u++){ const q = (v*n+u)*4, U = a+u, V = b+v; I.data[q] = 75; I.data[q+1] = 45; I.data[q+2] = 31; I.data[q+3] = U >= 0 && V >= 0 && U < g.FW && V < g.FH && g.fog[V*g.FW+U] ? 0 : 255; } y.putImageData(I,0,0); x.drawImage(EL.nb,(g.x0+a*FC-A.x)*s,(g.y0+b*FC-A.y)*s,n*FC*s,m*FC*s);
}
function elMini(){
  const g = G, c = g.colonies[0], A = elAus(), mw = mini.width, mh = mini.height, s = mw/A.w, x = mctx, P = (a,b) => [(a-A.x)*s,(b-A.y)*s]; x.setTransform(1,0,0,1,0,0); x.globalAlpha = 1; elKarte(x,A,s);
  x.fillStyle = '#fff3c4'; for (const f of g.foods) if (seen(f.x,f.y)){ const [a,b] = P(f.x,f.y); x.fillRect(a-1.5,b-1.5,3,3); } x.fillStyle = c.color; for (let i=0;i<c.ants.length;i+=2) if (!c.ants[i].inn){ const [a,b] = P(c.ants[i].x,c.ants[i].y); x.fillRect(a-.7,b-.7,1.8,1.8); }
  x.fillStyle = '#ff7a5c'; for (const q of g.bugs) if (!q.z && seen(q.x,q.y)){ const [a,b] = P(q.x,q.y); x.fillRect(a-1,b-1,2,2); } x.strokeStyle = '#120d09'; x.lineWidth = 1.5; for (const n of g.nests) if (seen(n.x,n.y)){ const [a,b] = P(n.x,n.y); x.fillStyle = '#e0573f'; x.beginPath(); x.moveTo(a,b-6); x.lineTo(a+6,b+5); x.lineTo(a-6,b+5); x.closePath(); x.fill(); x.stroke(); }
  const [hx,hy] = P(c.x,c.y), a = Math.max(9,Math.min(mw-9,hx)), b = Math.max(9,Math.min(mh-9,hy)); x.fillStyle = '#ffd043'; x.beginPath(); x.moveTo(a-7,b+5); x.lineTo(a-8,b-5); x.lineTo(a-3,b-1); x.lineTo(a+.5,b-7); x.lineTo(a+3.5,b-1); x.lineTo(a+8,b-4); x.lineTo(a+6.5,b+5); x.closePath(); x.fill(); x.stroke();
  x.strokeStyle = '#f3e7d3'; x.strokeRect((cam.x-A.x)*s,(cam.y-A.y)*s,VW/cam.z*s,VH/cam.z*s);
}
function elSprung(u,v){ const c = G.colonies[0], A = elAus(), x = A.x+u*A.w, y = A.y+v*A.h, k = Math.hypot(Math.max(A.x+120,Math.min(A.x+A.w-120,c.x))-x,Math.max(A.y+120,Math.min(A.y+A.h-120,c.y))-y) < 170; cam.x += ((k ? c.x : x)-A.x-A.w/2)*(k ? 1 : .22); cam.y += ((k ? c.y : y)-A.y-A.h/2)*(k ? 1 : .22); clampCam(); }   // Tipp auf die Krone führt heim, sonst gleitet die Kamera in die Richtung
function elFoto(){ const g = G; if (!elAn() || !g.uw || g.uw.klein.size < 1) return; const [c,x] = mkCv(660,434), A = {w:1500,h:986,x:g.opts.hx-750,y:g.opts.hy-520}; elKarte(x,A,.44); try { store.set(EL.bkey,c.toDataURL('image/jpeg',.72)); } catch(e){} }
// ---- Unerkundet ist dunkle Erde mit getuschtem Rand. Der Umriss wird nur neu gerechnet, wenn etwas Neues entdeckt ist
let elMus = null;
function elNebel(){   // nur der Ausschnitt, den man sieht, mit etwas Rand
  const g = G, d = 20, j = performance.now(), z = cam.z, sx = cam.x, sy = cam.y, sw = VW/z, sh = VH/z, B = g.elB;
  if (g.fogDirty){ g.fogDirty = false; g.hell = null; g.elN = 1; }
  if (!B || sx < B[0]+60 || sy < B[1]+60 || sx+sw > B[2]-60 || sy+sh > B[3]-60 || B[4] !== g.x0+g.W*3+g.y0*7+g.H*11 && g.elN || g.elN && j-g.elPT > 450){ g.elN = 0; g.elPT = j; const X = Math.floor((sx-260)/d)*d, Y = Math.floor((sy-260)/d)*d, a = Math.ceil((sw+520)/d)+2, b = Math.ceil((sh+520)/d)+2; g.elB = [X,Y,X+(a-1)*d,Y+(b-1)*d,g.x0+g.W*3+g.y0*7+g.H*11];
    const f0 = (x,y) => x < 0 || y < 0 || x >= g.FW || y >= g.FH ? 0 : g.fog[y*g.FW+x], u0 = Math.floor((X-g.x0)/FC)-2, v0 = Math.floor((Y-g.y0)/FC)-2, n = Math.ceil(a*d/FC)+5, m = Math.ceil(b*d/FC)+5, M = new Float32Array(n*m); for (let q=0;q<m;q++) for (let p=0;p<n;p++){ const x = u0+p, y = v0+q; M[q*n+p] = (f0(x,y)*4+(f0(x-1,y)+f0(x+1,y)+f0(x,y-1)+f0(x,y+1))*2+f0(x-1,y-1)+f0(x+1,y-1)+f0(x-1,y+1)+f0(x+1,y+1))/16; }
    const F = new Float32Array(a*b); for (let y=0;y<b;y++) for (let x=0;x<a;x++){ const wx = X+x*d, wy = Y+y*d, u = (wx-g.x0)/FC-.5-u0, v = (wy-g.y0)/FC-.5-v0, i = Math.floor(u), k = Math.floor(v), p = u-i, q = v-k, o = k*n+i; F[y*a+x] = 1.5-((M[o]*(1-p)+M[o+1]*p)*(1-q)+(M[o+n]*(1-p)+M[o+n+1]*p)*q)+(vnoise(wx/62,wy/62,g.opts.nr%997+31)-.5)*.5; }
    g.elP = linie(F,a,b,d,1); g.elQ = new Path2D(); g.elQ.rect(-900,-900,a*d+1800,b*d+1800); g.elQ.addPath(g.elP); }
  if (!elMus){ const [c,x] = mkCv(640,640), R = mulberry32(9); x.fillStyle = '#4b2d1f'; x.fillRect(0,0,640,640); for (let i=0;i<46;i++){ const u = 24+R()*592, v = 24+R()*592; x.fillStyle = R() < .5 ? '#573624' : '#40251a'; x.fill(KW.zeug.rund(u,v,6+R()*16,R,{n:8,q:.6,un:.22})); } elMus = ctx.createPattern(c,'repeat'); }
  ctx.save(); ctx.translate(g.elB[0],g.elB[1]); ctx.lineJoin = 'round'; ctx.fillStyle = elMus; ctx.fill(g.elQ,'evenodd'); ctx.strokeStyle = '#241019'; ctx.lineWidth = 7; ctx.stroke(g.elP); ctx.translate(-2,-2.5); ctx.strokeStyle = '#7a4c34'; ctx.lineWidth = 2; ctx.stroke(g.elP); ctx.restore();
}
function elWasser(tt,inView){ const g = G; ctx.strokeStyle = 'rgba(236,250,252,.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); for (const l of [g.colonies[0].ants,g.bugs]) for (const a of l) if (!a.inn && g.nassF[gi(a.x,a.y)] && inView(a.x,a.y) && !(a.k && INSECTS[a.k] && INSECTS[a.k].fly)){ const r = 9+((tt*1.6+a.ph)%1)*7; ctx.moveTo(a.x+r,a.y+2); ctx.ellipse(a.x,a.y+2,r,r*.55,0,0,5.2); } ctx.stroke(); }
// ---- Gründen, weiterspielen, von vorn in derselben Welt
function elStart(nr){   // ohne Nummer: die eigene Welt. Es gibt nur eine, beim ersten Mal würfelt sie der Zufall
  let alt = elAlt(); if (!alt || nr && alt.nr !== nr) store.set(EL.wkey,alt = {nr:nr || 10000+Math.floor(Math.random()*9e6), alt:[], best:0}); nr = alt.nr; const n = alt.alt, w = elWelt(nr), l = n[n.length-1]; w.heim = n.slice(); let p;
  if (l){ const t = Math.random()*6.283; p = w.platz(l.x+Math.cos(t)*1700,l.y+Math.sin(t)*1700); } else p = w.platz(0,0);   // ein neues Volk fängt weit weg vom alten Hügel an
  const d = cards.deck.filter(k => cards.c[k] && NATUR[k]).slice(0,rvn()), won = cards.won, basis = elBasis(won); store.del(EL.key); store.del(EL.key+'.sicherung'); rtool = {k:'none'}; rpan = null;
  begin({mode:'endlos', nr, seed:(nr*7+n.length*101)|0, hx:p.x, hy:p.y, volk:n.length+1, won, basis, level:basis, species:'lasius', queen:cards.queen, deck:decktSatt(d).slice(0,rvn())}); const c = G.colonies[0]; G.tut = null; c.rev.sawQ = true; elTakt(); camStart(); revHud(); saveGame();
  toast(n.length ? 'Dieselbe Welt, neues Volk. Grabt euch nach oben.' : elName(nr,G.heimat)+'. Grabt euch einen Weg nach oben.','good');
}
function elWeiter(){ if (!loadGame(EL.key)) return false; $('menu').hidden = true; $('end').hidden = true; setSpeed(1); setTool('pan'); G.tut = null; camStart(); toast('Willkommen zurück. '+elZeit(G.t)+'.','good'); return true; }
function elEnde(){
  const g = G, c = g.colonies[0], j = elJahr(g.t), w = elAlt() || {nr:g.opts.nr, alt:[], best:0}; g.over = true; elFoto(); w.alt.push({x:Math.round(c.x), y:Math.round(c.y), j, q:c.qKey, b:g.heimat}); w.best = Math.max(w.best || 0,j); store.set(EL.wkey,w); store.del(EL.key); store.del(EL.key+'.sicherung');
  $('endTitle').textContent = 'Deine Königin ist gefallen'; $('endSub').textContent = `Euer ${g.opts.volk}. Volk hielt bis ${elZeit(g.t)}. Die Welt bleibt, ihr fangt ganz von vorn an.`; $('endStars').innerHTML = ''; endZahlen(c.st.gathered,c.st.born,c.st.kills,G.nestKills,'feind','Nester zerstört'); $('endExp').innerHTML = ''; $('endWende').hidden = true;
  $('btnMenu').hidden = false; $('btnAgain').textContent = 'Neues Volk, dieselbe Welt'; endAction = () => { $('end').hidden = true; elStart(); }; setTimeout(() => { if (G === g) $('end').hidden = false; },900);
}
// ---- Seite „Deine Welt“
const elBrett = (f,wo,t,g,art) => `<button class="w elb" ${art} style="${wo}"><i class="tu t-brett_${f} voll"></i><span class="sbt${f === 'holz2' ? '' : ' du'}" style="--g:${g}">${t}</span></button>`;
function elSeite(){
  if (!elFrei()){ $('elB').innerHTML = tuW('Öffnet ab Level '+EL.ab,422,140,24,'go2'); return; } elFoto(); const sv = store.get(EL.key), W = elAlt(), da = sv && sv.opts, tot = !da && W && W.alt.length, b = (da || tot) && store.get(EL.bkey), l = tot ? W.alt[W.alt.length-1] : 0, ort = da ? elName(sv.opts.nr,sv.heimat) : tot ? elName(W.nr,l.b) : 'Unentdecktes Land', n = da ? sv.opts.volk || 1 : 0;
  $('elB').innerHTML = `<div class="w v86" style="${tuH(6,10,460,309,20,44,460,309)};transform:rotate(-1.1deg)"><span class="w elkarte" style="${tuP(0,0,460,309)}"><canvas id="elC" width="880" height="578" aria-label="${b ? 'Die Gegend um deinen Hügel' : 'Noch unentdeckt'}"></canvas></span>${tuB('krone',215,b ? 143 : 121,30,21)}${tuB('klammer',222,-13,16,26)}</div>
    <div class="w" style="${tuH(500,-2,322,330,54,352,322,330)}">${tuB('tafel',6,0,310,88)}${tuW(ort,161,30,25,'du')}${tuW(da ? (n > 1 ? n+'. Volk · ' : '')+elZeit(sv.t) : tot ? (W.alt.length > 1 ? W.alt.length+' Völker lebten hier' : 'Ein Volk lebte hier') : 'Eine Welt ohne Ende',161,60,14.5,'du')}
    ${elBrett('gruen',tuP(16,118,290,66),da ? 'Weiterspielen' : tot ? 'Neues Volk' : 'Aufbrechen',25,da ? 'data-el="weiter"' : 'data-el="los"')}${da ? W && W.best > 1 ? tuW('Rekord: Jahr '+W.best,161,212,15,'go2') : '' : tuW(tot ? 'Dieselbe Welt, aber ganz von vorn und an einem anderen Ort.' : 'Was da draußen liegt, finden erst deine Ameisen heraus.',161,216,14,'',270)}</div>`;
  const x = $('elC').getContext('2d'), leer = () => { const R = mulberry32(9); x.fillStyle = '#4b2d1f'; x.fillRect(0,0,880,578); for (let i=0;i<70;i++){ x.fillStyle = R() < .5 ? '#573624' : '#40251a'; x.fill(KW.zeug.rund(R()*880,R()*578,8+R()*24,R,{n:8,q:.6,un:.22})); } }; leer(); if (b){ const i = new Image(); i.onload = () => x.drawImage(i,0,0,880,578); i.src = b; }
}
$('elB').addEventListener('click', e => { const b = e.target.closest('[data-el]'); if (!b) return; if (b.dataset.el === 'los') return elStart(); if (!elWeiter()){ toast('Der Stand lässt sich nicht laden. Er bleibt gespeichert.','danger'); goPage('endlos',true); } });

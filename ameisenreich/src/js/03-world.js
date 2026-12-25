// ---------- freie Grafiken laden (ASSETS kommt aus build.sh) ----------
const IMG = {};
const ASSETS_READY = Promise.all(Object.keys(typeof ASSETS === 'object' ? ASSETS : {}).filter(k => !/^(sfx|f|mus)_/.test(k)).map(k => new Promise(r => {
  const i = new Image(); i.onload = () => { IMG[k] = i; r(); }; i.onerror = () => r(); i.src = ASSETS[k];
}))).then(() => { for (const k in SPR) delete SPR[k]; SPIDER = null; TOON = {}; if (G){ G.bgKey = -1; for (const c of G.colonies) c.spr = null; } if (!document.getElementById('menu').hidden) syncMenu(); });
const TEX_TILE = 560;
// Sprite aus dem Atlas (3D-gerendert, Schatten eingebacken) mittig zeichnen; size = größte Kante in Weltpixeln
// ---------- Pixel-Cartoon-Stil: grobe Pixel, Cel-Shading, dunkle Umrisse ----------
const PIX_ON = () => true;   // Cartoon-Stil (Umriss, Cel-Shading) ist die Grafik-Engine
const pixSize = () => 1;   // Sprites mit 1 Bildpunkt je Welt-Einheit gebacken (weich, nicht grob)
const OUTLINE = [26,17,10];
let TOON = {};
function toonize(img, sx, sy, sw, sh, ol, keep){
  const pad = keep ? 0 : ol+1, W = sw+pad*2, H = sh+pad*2;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', {willReadFrequently:true});
  x.drawImage(img, sx, sy, sw, sh, pad, pad, sw, sh);
  const id = x.getImageData(0,0,W,H), d = id.data, n = W*H, m = new Uint8Array(n), T = 4;
  for (let i=0;i<n;i++){ const o = i*4, a = d[o+3]; if (!a) continue;
    let r = d[o], g = d[o+1], b = d[o+2]; const l = .3*r+.59*g+.11*b;
    if (a < 225 && l < 60){ d[o] = 20; d[o+1] = 12; d[o+2] = 6; d[o+3] = a < 40 ? 0 : 92; continue; }   // weicher Schatten → flacher Cartoon-Schatten
    if (a < 100){ d[o+3] = 0; continue; }
    const t0 = l/256*T, tf = Math.floor(t0), st = t0-tf, lq = (tf+(st < .35 ? 0 : st > .65 ? 1 : (st-.35)/.3)+.12)/T*256, k = (.7*l+.3*lq+6+34*Math.pow(1-l/256,3))/(l||1);   // Licht sanft in Stufen, die Zeichnung der Oberfläche bleibt erhalten
    r *= k; g *= k; b *= k; const av = (r+g+b)/3; r = av+(r-av)*1.22; g = av+(g-av)*1.22; b = av+(b-av)*1.22;   // etwas kräftigere Farben
    d[o] = r < 0 ? 0 : r > 255 ? 255 : r; d[o+1] = g < 0 ? 0 : g > 255 ? 255 : g; d[o+2] = b < 0 ? 0 : b > 255 ? 255 : b; d[o+3] = 255; m[i] = 1;
  }
  if (ol > 0){ const h = new Uint8Array(n);
    for (let y=0;y<H;y++){ let run = -1e9; for (let x0=0;x0<W;x0++){ if (m[y*W+x0]) run = x0; if (x0-run <= ol) h[y*W+x0] = 1; } run = 1e9; for (let x0=W-1;x0>=0;x0--){ if (m[y*W+x0]) run = x0; if (run-x0 <= ol) h[y*W+x0] = 1; } }
    for (let x0=0;x0<W;x0++){ let run = -1e9; for (let y=0;y<H;y++){ if (h[y*W+x0]) run = y; if (y-run <= ol && !m[y*W+x0]){ const o = (y*W+x0)*4; d[o] = OUTLINE[0]; d[o+1] = OUTLINE[1]; d[o+2] = OUTLINE[2]; d[o+3] = 255; } }
      run = 1e9; for (let y=H-1;y>=0;y--){ if (h[y*W+x0]) run = y; if (run-y <= ol && !m[y*W+x0]){ const o = (y*W+x0)*4; d[o] = OUTLINE[0]; d[o+1] = OUTLINE[1]; d[o+2] = OUTLINE[2]; d[o+3] = 255; } } }
  }
  x.putImageData(id,0,0); const o = document.createElement('canvas'); o.width = W; o.height = H; o.getContext('2d').drawImage(c,0,0); o.pad = pad; c.width = c.height = 1; return o;   // Kopie im Grafikspeicher
}
const pxScale = () => G && G.W*G.H*4 > 1.7e7 ? 1.25 : 1.6;   // Bildpunkte je Welt-Einheit bei Zoom 1
function shrink(img, sx, sy, sw, sh, tw, th){ const t = document.createElement('canvas'); t.width = tw; t.height = th; const x = t.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(img, sx, sy, sw, sh, 0, 0, tw, th); return t; }
// Tierbilder: auf echte Pixelgröße verkleinern (1,5× Dichte für die Hauptfiguren), 1-Pixel-Umriss
const toonFrame = (cvs, worldSize) => { if (!PIX_ON()) return cvs; const t = Math.max(8, Math.round(worldSize*pxScale()*1.5)); return toonize(shrink(cvs, 0, 0, cvs.width, cvs.height, t, t), 0, 0, t, t, 1, true); };
function toonGround(cv){   // Boden: weich gemalt, ruhiger und heller als die Dinge darauf, damit Ameisen und Futter lesbar bleiben
  const W = cv.width, H = cv.height, t = document.createElement('canvas'); t.width = W; t.height = H; const x = t.getContext('2d', {willReadFrequently:true}), B = BIOMES[G.biome] || BIOMES.forest;
  if ('filter' in x) x.filter = `blur(${(1.1*pxScale()).toFixed(1)}px)`; x.drawImage(cv,0,0); x.filter = 'none';
  const id = x.getImageData(0,0,W,H), d = id.data; let m = 0, n = 0; for (let i=0;i<d.length;i+=4096){ m += .3*d[i]+.59*d[i+1]+.11*d[i+2]; n++; } m /= n || 1;
  const ziel = B.dark > .4 ? Math.max(m,46) : B.schnee ? Math.max(m,176) : Math.max(m,B.dark > .2 ? 82 : 108), h = ziel/(m||1);   // Grundhelligkeit je Gebiet, Kontrast halbiert
  for (let i=0;i<d.length;i+=4){ const l = .3*d[i]+.59*d[i+1]+.11*d[i+2], k = h*(m+(l-m)*.62)/(l||1); d[i] = Math.min(255,d[i]*k); d[i+1] = Math.min(255,d[i+1]*k); d[i+2] = Math.min(255,d[i+2]*k); }
  cv.getContext('2d').putImageData(id,0,0);
}
function atl(x, name, cx, cy, size, rot, alpha){
  const A = IMG.atlas, r = typeof ATLAS === 'object' && ATLAS[name]; if (!A || !r) return false;
  if (PIX_ON()){   // als Pixel-Sprite in echter Bildpunktgröße, mit 1-Pixel-Umriss
    const fx = x.filter && x.filter !== 'none' ? x.filter : '', key = name+'|'+Math.round(size)+'|'+fx; let t = TOON[key];
    if (!t){ const sc = size/Math.max(r[2],r[3])*pxScale(), tw = Math.max(2, Math.round(r[2]*sc)), th = Math.max(2, Math.round(r[3]*sc));
      t = TOON[key] = toonize(shrink(A, r[0], r[1], r[2], r[3], tw, th), 0, 0, tw, th, 1);
      if (fx){ const c = document.createElement('canvas'); c.width = t.width; c.height = t.height; const y = c.getContext('2d'); y.filter = fx; y.drawImage(t,0,0); t = TOON[key] = c; } }   // Farbfilter je Bildvorlage einmal statt je Pflanze über die ganze Karte: Weltaufbau 5 s → unter 1 s
    const k = 1/pxScale();
    x.save(); if (fx) x.filter = 'none'; x.imageSmoothingEnabled = true; x.translate(cx,cy); if (rot) x.rotate(rot); if (alpha != null) x.globalAlpha = alpha;
    x.drawImage(t, -t.width*k/2, -t.height*k/2, t.width*k, t.height*k); x.restore(); return true;
  }
  const s = size/Math.max(r[2],r[3]);
  x.save(); x.translate(cx,cy); if (rot) x.rotate(rot); if (alpha != null) x.globalAlpha = alpha;
  x.drawImage(A, r[0],r[1],r[2],r[3], -r[2]*s/2, -r[3]*s/2, r[2]*s, r[3]*s); x.restore(); return true;
}
const SEASON_FX = ['saturate(1.15) brightness(1.12)', 'saturate(1.1) brightness(1.1)', 'sepia(.45) saturate(1.2) hue-rotate(-12deg) brightness(.95)', 'saturate(.25) brightness(1.12) contrast(.9)'];
// Bodenbewuchs je Jahreszeit: [Sprite-Präfix, Anzahl Varianten, Größe min, Größe max, Gewicht]
const DECOR = [
  [['dand',4,46,64,3],['cel',4,32,42,4],['fern',4,58,80,2],['grass',2,34,46,4],['twig',3,52,80,1],['bark',4,26,38,1]],
  [['dand',4,46,64,2],['cel',4,32,42,2],['fern',4,58,80,3],['grass',2,34,46,5],['twig',3,52,80,1.5],['bark',4,26,38,1.5]],
  [['fern',4,58,80,2],['grass',2,34,46,3],['twig',3,52,80,3],['bark',4,26,38,3],['dand',4,44,58,.6]],
  [['twig',3,52,80,3],['bark',4,26,38,3],['fern',4,50,66,1],['grass',2,30,40,1]],
];
const TEMPERATE = {forest:1, meadow:1, swamp:1};
const GLOW_COL = {shr:['#39f0ff','#ff4fd8','#9dff3a','#ffb43a'], cry:['#8a5cff','#3ad7ff','#ff3a7a']};
function drawDecor(x, si, R){
  const g = G, B = BIOMES[g.biome] || BIOMES.forest, set = B.decor || DECOR[si], tot = set.reduce((s,d) => s+d[4], 0);
  const n = Math.round(g.W*g.H/(B.decor ? 13000 : 16000));
  const hasF = 'filter' in x; if (hasF) x.filter = B.decorFx ? B.decorFx : TEMPERATE[g.biome] ? SEASON_FX[si] : 'saturate(1.2) contrast(1.05)';
  const items = [];
  for (let i=0;i<n;i++){
    const px = R()*g.W, py = R()*g.H;
    let q = R()*tot, d = set[0]; for (const e of set){ q -= e[4]; if (q <= 0){ d = e; break; } }
    const sz = (d[2]+R()*(d[3]-d[2]))*1.4, v = (R()*d[1])|0, rot = R()*6.283;
    if (g.sites.some(c => Math.hypot(c.x-px,c.y-py) < 72+sz*.5)) continue;
    if (g.rocks.some(rk => Math.hypot(rk.x-px,rk.y-py) < rk.r+sz*.3)) continue;
    const steht = d[0] === 'shr' || d[0] === 'cry';   // schräg von oben gerendert: aufrecht lassen, nur leicht neigen
    items.push([py, d[0]+(v+(d[5] || 0)), px, steht ? sz*1.25 : sz, steht ? (rot-3.14)*.05 : rot]);
  }
  items.sort((a,b) => (a[1] < b[1] ? -1 : 1)); // flache Sachen (Rinde, Zweige) zuerst
  const order = ['bark','twig','qlf','qbr','shell','root','proot','grass','clov','cel','ice','dand','peri','urs','gaz','emp','heli','net','succ','leip','weed','cal','fern','ant','shr','cry'];
  const oi = n => { const k = order.indexOf(n.replace(/\d/g,'')); return k < 0 ? 99 : k; };
  items.sort((a,b) => oi(a[1]) - oi(b[1]) || a[0]-b[0]);
  for (const [py,name,px,sz,rot] of items){
    atl(x, name, px, py, sz, rot);
    const gk = name.slice(0,3); if (GLOW_COL[gk]) g.glows.push({x:px, y:py, r:sz*1.7, c:GLOW_COL[gk][+name[3] || 0]});
  }
  if (hasF) x.filter = 'none';
}   // Weltgröße einer Bodenkachel

// ---------- world graphics: ground, rocks, decoration (cached per season) ----------
// Licht kommt einheitlich von oben links (LX, LY). Alles hier wird einmal pro Jahreszeit in g.bg gezeichnet.
const LX = -.6, LY = -.8;
const GROUND = [ // Frühling, Sommer, Herbst, Winter: Erde dunkel/mittel/hell, Moos, Gras dunkel/hell, Akzent
  {soil:['#2b2016','#44331f','#5e4a31'], moss:'#3d5a22', g1:'#3f6a24', g2:'#8fbf4a', tint:null},
  {soil:['#2d2116','#4a3722','#6a5236'], moss:'#4a5a23', g1:'#4d6a22', g2:'#b5c25a', tint:null},
  {soil:['#2c1f15','#46321f','#644a30'], moss:'#5a4d22', g1:'#6b5a22', g2:'#d0913a', tint:'rgba(150,80,20,.06)'},
  {soil:['#2a241f','#403a33','#5b544b'], moss:'#3f4a3a', g1:'#4a5446', g2:'#dfe6ea', tint:'rgba(200,215,235,.10)'},
];
function hash2(x,y,s){ let h = (x*374761393 + y*668265263 + s*982451653)|0; h = Math.imul(h^(h>>>13),1274126177); return ((h^(h>>>16))>>>0)/4294967296; }
function vnoise(x,y,s){
  const xi = Math.floor(x), yi = Math.floor(y), xf = x-xi, yf = y-yi;
  const u = xf*xf*(3-2*xf), v = yf*yf*(3-2*yf);
  const a = hash2(xi,yi,s), b = hash2(xi+1,yi,s), c = hash2(xi,yi+1,s), d = hash2(xi+1,yi+1,s);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
function fbm(x,y,s){ return vnoise(x,y,s)*.55+vnoise(x*2.1,y*2.1,s+1)*.28+vnoise(x*4.3,y*4.3,s+2)*.17; }
function hex(c){ const n = parseInt(c.slice(1),16); return [n>>16&255, n>>8&255, n&255]; }
function mix(a,b,t){ return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t]; }

function renderBackground(){
  const g = G, si = g.seasons ? season().i : 1, P = GROUND[si], seed = (g.opts.seed|0) || 7;
  const t0 = performance.now();
  const R = mulberry32(seed*31+5);
  const SCL = PIX_ON() ? pxScale() : 1;   // Pixel-Stil: Boden direkt in Pixelauflösung zeichnen
  if (!g.bg || g.bg.scl !== SCL){ g.bg = document.createElement('canvas'); g.bg.width = Math.ceil(g.W*SCL); g.bg.height = Math.ceil(g.H*SCL); g.bg.scl = SCL; }
  const cv = g.bg, x = cv.getContext('2d');   // nie willReadFrequently: sonst liegt die Wiese im Arbeitsspeicher und wird in jedem Bild neu übertragen
  x.setTransform(SCL,0,0,SCL,0,0);
  // 1) Farbfeld aus Rauschen (klein rechnen, weich hochskalieren)
  const SW = Math.ceil(g.W/6), SH = Math.ceil(g.H/6);
  const lo = document.createElement('canvas'); lo.width = SW; lo.height = SH;
  const lx = lo.getContext('2d'), img = lx.createImageData(SW,SH), d = img.data;
  const s0 = hex(P.soil[0]), s1 = hex(P.soil[1]), s2 = hex(P.soil[2]), mo = hex(P.moss);
  for (let j=0;j<SH;j++) for (let i=0;i<SW;i++){
    const n = fbm(i/38, j/38, seed), m = fbm(i/55+40, j/55, seed+9), q = hash2(i,j,seed+3);
    let col = n < .5 ? mix(s0,s1,n*2) : mix(s1,s2,(n-.5)*2);
    if (m > .56) col = mix(col, mo, Math.min(.75,(m-.56)*3.2));
    const gr = (q-.5)*16, k = (j*SW+i)*4;
    d[k] = col[0]+gr; d[k+1] = col[1]+gr; d[k+2] = col[2]+gr*.8; d[k+3] = 255;
  }
  lx.putImageData(img,0,0);
  x.imageSmoothingEnabled = true; x.drawImage(lo,0,0,g.W,g.H);
  // 1b) Foto-Bodentextur (Poly Haven, CC0) – Rauschfeld darüber bricht die Kachel-Wiederholung
  const B = BIOMES[g.biome] || BIOMES.forest; g.glows = [];
  const tex = B.tex ? IMG[B.tex] : IMG[['ground_spring','ground_summer','ground_autumn','ground_summer'][si]];
  if (tex){
    const pat = x.createPattern(tex,'repeat'); pat.setTransform(new DOMMatrix().scale(TEX_TILE/tex.width));
    const hasF = 'filter' in x; if (hasF) x.filter = B.grade;
    x.globalAlpha = 1; x.fillStyle = pat; x.fillRect(0,0,g.W,g.H);
    if (hasF) x.filter = 'none';
    if (B.wash){ x.globalCompositeOperation = 'soft-light'; x.fillStyle = B.wash.replace(/[\d.]+\)$/, m => Math.min(1, parseFloat(m)*3)+')'); x.fillRect(0,0,g.W,g.H); x.globalCompositeOperation = 'source-over'; }
    if (si === 3 && TEMPERATE[g.biome]){ x.globalCompositeOperation = 'saturation'; x.fillStyle = 'rgba(128,128,128,.75)'; x.fillRect(0,0,g.W,g.H); x.globalCompositeOperation = 'source-over'; }
    x.globalCompositeOperation = 'soft-light'; x.globalAlpha = .55; x.drawImage(lo,0,0,g.W,g.H);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    x.fillStyle = 'rgba(20,12,6,.18)'; x.fillRect(0,0,g.W,g.H);
  }
  const photo = !!tex;
  // 2) feine Körnung (Sand und Krümel)
  const nGrain = photo ? 0 : g.W*g.H/90;
  for (let i=0;i<nGrain;i++){
    const px = R()*g.W, py = R()*g.H, s = .6+R()*R()*2.2, l = R();
    x.fillStyle = l < .5 ? 'rgba(15,9,4,.35)' : 'rgba(230,200,150,.10)';
    x.fillRect(px,py,s,s);
  }
  // 3) Kiesel mit Licht und Schatten
  const nPeb = photo ? 0 : g.W*g.H/2600;
  for (let i=0;i<nPeb;i++){
    const px = R()*g.W, py = R()*g.H, r = 1.4+R()*R()*5, rot = R()*3, v = 95+R()*70|0;
    x.fillStyle = 'rgba(0,0,0,.32)'; x.beginPath(); x.ellipse(px+r*.35,py+r*.45,r,r*.72,rot,0,6.283); x.fill();
    const gr = x.createRadialGradient(px+LX*r*.5,py+LY*r*.5,r*.1,px,py,r*1.1);
    gr.addColorStop(0,`rgb(${v+50},${v+40},${v+28})`); gr.addColorStop(1,`rgb(${v-35},${v-42},${v-50})`);
    x.fillStyle = gr; x.beginPath(); x.ellipse(px,py,r,r*.72,rot,0,6.283); x.fill();
  }
  // 4) Zweige
  for (let i=0;i<(photo ? 0 : g.W*g.H/90000);i++){
    let px = R()*g.W, py = R()*g.H, a = R()*6.283; const L = 30+R()*70, w = 2+R()*2.5;
    x.lineCap = 'round';
    for (const [col,ox,oy,ww] of [['rgba(0,0,0,.35)',2,3,w],['#4e3a26',0,0,w],['rgba(190,150,100,.35)',-.5,-.7,w*.35]]){
      x.strokeStyle = col; x.lineWidth = ww; x.beginPath(); x.moveTo(px+ox,py+oy);
      x.quadraticCurveTo(px+ox+Math.cos(a+.3)*L*.5, py+oy+Math.sin(a+.3)*L*.5, px+ox+Math.cos(a)*L, py+oy+Math.sin(a)*L); x.stroke();
    }
  }
  // 5) Laub (im Herbst viel)
  const leafCols = si === 2 ? ['#b8562a','#d08a2e','#8f3f22','#c9a23d'] : si === 3 ? ['#6d5a48','#5c4c3e'] : ['#5f7a2e','#7a6a33','#4e6a2a'];
  const nLeaf = photo ? 0 : g.W*g.H/(si === 2 ? 9000 : 40000);
  for (let i=0;i<nLeaf;i++) drawLeafShape(x, R()*g.W, R()*g.H, 5+R()*7, R()*6.283, leafCols[(R()*leafCols.length)|0], .9);
  // 6) Grasbüschel in Moosflächen
  const c1 = P.g1, c2 = P.g2;
  for (let i=0;i<g.W*g.H/(photo ? 1e12 : 7000);i++){
    const cx = R()*g.W, cy = R()*g.H;
    if (fbm(cx/6/55+40, cy/6/55, seed+9) < .5 && R() < .75) continue;
    const blades = 6+(R()*12|0);
    x.fillStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.ellipse(cx+3,cy+3,8,4,0,0,6.283); x.fill();
    for (let b=0;b<blades;b++){
      const a = -Math.PI/2+(R()-.5)*1.9, L = 7+R()*13, bx = cx+(R()-.5)*7, by = cy+(R()-.5)*4;
      const ex = bx+Math.cos(a)*L, ey = by+Math.sin(a)*L*.8;
      const lg = x.createLinearGradient(bx,by,ex,ey); lg.addColorStop(0,c1); lg.addColorStop(1,c2);
      x.strokeStyle = lg; x.lineWidth = 1.1+R()*.8; x.lineCap = 'round';
      x.beginPath(); x.moveTo(bx,by); x.quadraticCurveTo(bx+Math.cos(a)*L*.5+(R()-.5)*4, by+Math.sin(a)*L*.4, ex, ey); x.stroke();
    }
  }
  // 7) Blumen im Frühling und Sommer
  if (si < 2 && !photo) for (let i=0;i<g.W*g.H/(si ? 60000 : 25000);i++){
    const px = R()*g.W, py = R()*g.H, r = 2.2+R()*1.6, col = ['#f4f1ea','#f2d04a','#b99be8','#f08aa0'][(R()*4)|0];
    x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.arc(px+1.5,py+2,r*1.6,0,6.283); x.fill();
    x.fillStyle = col;
    for (let k=0;k<5;k++){ const a = k*1.2566+R()*.2; x.beginPath(); x.ellipse(px+Math.cos(a)*r,py+Math.sin(a)*r,r*.8,r*.5,a,0,6.283); x.fill(); }
    x.fillStyle = '#e8a52a'; x.beginPath(); x.arc(px,py,r*.5,0,6.283); x.fill();
  }
  // 8) Felsen: Kontaktschatten, Körper mit Licht, Kante, Risse, Moos
  if (PIX_ON()) toonGround(cv);
  gKarte(x, R);
  if (B.pools) drawPools(x, R);
  if (B.lava) drawLava(x, R);
  if (IMG.atlas) drawDecor(x, si, R);
  for (const rk of g.rocks) drawRock(x, rk, si, R);
  // 9) Jahreszeit-Tönung und Rand-Vignette
  if (P.tint){ x.fillStyle = P.tint; x.fillRect(0,0,g.W,g.H); }
  if (si === 3 && TEMPERATE[g.biome]){ // Reif auf dem Boden
    for (let i=0;i<g.W*g.H/500;i++){ x.fillStyle = 'rgba(240,246,255,'+(.15+R()*.35)+')'; x.fillRect(R()*g.W,R()*g.H,1+R()*1.5,1+R()*1.5); }
  }
  const v = x.createRadialGradient(g.W/2,g.H/2,Math.min(g.W,g.H)*.4,g.W/2,g.H/2,Math.max(g.W,g.H)*.75);
  v.addColorStop(0,'rgba(0,0,0,0)'); v.addColorStop(1,`rgba(0,0,0,${.4+B.dark*.4})`);
  x.fillStyle = v; x.fillRect(0,0,g.W,g.H);
  g.bgKey = si; g.bgMs = Math.round(performance.now()-t0);
}
// Sumpf: dunkle Tümpel mit Algenrand und Spiegelung (nur Optik)
function drawPools(x, R){
  const g = G, n = Math.round(g.W*g.H/260000);
  for (let i=0;i<n;i++){
    const cx = R()*g.W, cy = R()*g.H, r = 40+R()*70;
    if (g.sites.some(c => Math.hypot(c.x-cx,c.y-cy) < 120+r)) continue;
    const pts = []; for (let k=0;k<12;k++){ const a = k/12*6.283; pts.push([Math.cos(a)*r*(.75+R()*.35), Math.sin(a)*r*(.6+R()*.3)]); }
    x.save(); x.translate(cx,cy);
    x.fillStyle = 'rgba(40,70,30,.55)'; poly(x, pts.map(p => [p[0]*1.12,p[1]*1.12]), 0, 0); x.fill();
    const wg = x.createRadialGradient(-r*.2,-r*.2,2,0,0,r); wg.addColorStop(0,'#1f4a48'); wg.addColorStop(.7,'#0f2626'); wg.addColorStop(1,'#09160f');
    x.fillStyle = wg; poly(x, pts, 0, 0); x.fill();
    x.strokeStyle = 'rgba(180,230,210,.22)'; x.lineWidth = 2; x.beginPath(); x.ellipse(-r*.25,-r*.18,r*.35,r*.12,-.3,0,6.283); x.stroke();
    for (let k=0;k<6;k++){ const a = R()*6.283, d = R()*r*.6; x.fillStyle = 'rgba(80,150,60,.8)'; x.beginPath(); x.ellipse(Math.cos(a)*d, Math.sin(a)*d*.7, 6+R()*6, 5+R()*4, R()*3, 0, 6.283); x.fill(); }
    x.restore();
  }
}
// Vulkanland: glühende Lavaspalten, merken sich Leuchtpunkte fürs Licht
function drawLava(x, R){
  const g = G, n = Math.round(g.W*g.H/180000);
  for (let i=0;i<n;i++){
    let px = R()*g.W, py = R()*g.H, a = R()*6.283;
    if (g.sites.some(c => Math.hypot(c.x-px,c.y-py) < 140)) continue;
    const pts = [[px,py]]; for (let k=0;k<6+R()*6;k++){ a += (R()-.5)*1.2; px += Math.cos(a)*(18+R()*22); py += Math.sin(a)*(18+R()*22); pts.push([px,py]); }
    for (const [w,col] of [[14,'rgba(255,60,10,.18)'],[7,'rgba(255,90,20,.55)'],[3.2,'#ffb02a'],[1.2,'#fff1b0']]){
      x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(pts[0][0],pts[0][1]); for (let k=1;k<pts.length-1;k++) x.quadraticCurveTo(pts[k][0],pts[k][1],(pts[k][0]+pts[k+1][0])/2,(pts[k][1]+pts[k+1][1])/2); x.lineTo(pts[pts.length-1][0],pts[pts.length-1][1]); x.stroke();
    }
    for (let k=0;k<pts.length;k+=2) g.glows.push({x:pts[k][0], y:pts[k][1], r:70, c:'#ff5a1a'});
  }
}
function drawLeafShape(x, px, py, L, a, col, alpha){
  x.save(); x.translate(px,py); x.rotate(a); x.globalAlpha = alpha;
  x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(1.5,2,L,L*.45,0,0,6.283); x.fill();
  const lg = x.createLinearGradient(0,-L*.45,0,L*.45); lg.addColorStop(0,col); lg.addColorStop(1,shade(col,-.35));
  x.fillStyle = lg; x.beginPath(); x.moveTo(-L,0); x.quadraticCurveTo(0,-L*.6,L,0); x.quadraticCurveTo(0,L*.6,-L,0); x.fill();
  x.strokeStyle = shade(col,.25); x.lineWidth = .6; x.beginPath(); x.moveTo(-L*.9,0); x.lineTo(L*.9,0);
  for (let k=-2;k<=2;k++){ if (!k) continue; x.moveTo(k*L*.3,0); x.lineTo(k*L*.3+L*.2, (k%2?1:-1)*L*.3); }
  x.stroke(); x.restore(); x.globalAlpha = 1;
}
function shade(c,f){ const [r,g,b] = hex(c); const t = f < 0 ? 0 : 255, k = Math.abs(f);
  return `rgb(${r+(t-r)*k|0},${g+(t-g)*k|0},${b+(t-b)*k|0})`; }
function drawRock(x, rk, si, R){
  if (IMG.atlas){
    const B = BIOMES[G.biome] || BIOMES.forest, pick = () => B.rocks[(R()*B.rocks.length)|0];
    const big = rk.r > 40, v = B.stump && big && R() < .5 ? 'stump' : pick(), rot = R()*6.283;
    if (v !== 'stump' || si !== 3){ // kein Baumstumpf unter Schnee: dann ein Stein
      const hasF = 'filter' in x; if (hasF) x.filter = B.rockFx || (TEMPERATE[G.biome] ? SEASON_FX[si] : 'saturate(1.15)');
      atl(x, v, rk.x, rk.y, rk.r*(v === 'stump' ? 2.5 : 2.35), rot);
      if (hasF) x.filter = 'none';
    } else atl(x, pick(), rk.x, rk.y, rk.r*2.35, rot);
    if ((si === 3 && TEMPERATE[G.biome]) || BIOMES[G.biome].schnee){ // Schneehaube
      const cx = rk.x+LX*rk.r*.25, cy = rk.y+LY*rk.r*.25, sg = x.createRadialGradient(cx, cy, 1, cx, cy, rk.r*.6);
      sg.addColorStop(0,'rgba(240,246,255,.38)'); sg.addColorStop(1,'rgba(240,246,255,0)');
      x.fillStyle = sg; x.beginPath(); x.arc(cx, cy, rk.r*.6, 0, 6.283); x.fill();
    }
    return;
  }
  x.save(); x.translate(rk.x, rk.y);
  for (let k=4;k>=1;k--){ x.fillStyle = `rgba(0,0,0,${.07*k/2})`; poly(x, rk.pts.map(p => [p[0]*(1+k*.06), p[1]*(1+k*.06)]), 4+k*1.5, 6+k*2); x.fill(); }
  const gr = x.createLinearGradient(LX*rk.r,LY*rk.r,-LX*rk.r,-LY*rk.r);
  gr.addColorStop(0,'#94867a'); gr.addColorStop(.5,'#5f564c'); gr.addColorStop(1,'#2e2924');
  x.fillStyle = gr; poly(x, rk.pts, 0, 0); x.fill();
  // obere Facette (heller, kleiner, versetzt zum Licht)
  const top = rk.pts.map(p => [p[0]*.62+LX*rk.r*.12, p[1]*.62+LY*rk.r*.12]);
  const tg = x.createLinearGradient(LX*rk.r,LY*rk.r,0,0); tg.addColorStop(0,'rgba(255,240,215,.22)'); tg.addColorStop(1,'rgba(255,240,215,.03)');
  x.fillStyle = tg; poly(x, top, 0, 0); x.fill();
  const tx = IMG.ground_summer;
  if (tx){ // Steinkörnung aus der Fototextur
    x.save(); poly(x, rk.pts, 0, 0); x.clip();
    const pat = x.createPattern(tx,'repeat'); pat.setTransform(new DOMMatrix().scale(.5));
    x.globalCompositeOperation = 'overlay'; x.globalAlpha = .8; x.fillStyle = pat; x.fillRect(-rk.r*1.5,-rk.r*1.5,rk.r*3,rk.r*3);
    x.globalCompositeOperation = 'saturation'; x.globalAlpha = .7; x.fillStyle = '#888'; x.fillRect(-rk.r*1.5,-rk.r*1.5,rk.r*3,rk.r*3);
    x.restore(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }
  x.strokeStyle = 'rgba(255,250,240,.18)'; x.lineWidth = 1.2; poly(x, rk.pts, 0, 0); x.stroke();
  x.strokeStyle = 'rgba(20,15,10,.45)'; x.lineWidth = 1;
  for (let k=0;k<2;k++){ const a = R()*6.283; x.beginPath(); x.moveTo(Math.cos(a)*rk.r*.15,Math.sin(a)*rk.r*.15);
    x.lineTo(Math.cos(a+.4)*rk.r*.45,Math.sin(a+.4)*rk.r*.45); x.lineTo(Math.cos(a+.2)*rk.r*.7,Math.sin(a+.2)*rk.r*.7); x.stroke(); }
  const moss = si === 3 ? 'rgba(235,242,250,' : 'rgba(95,115,55,';
  for (let k=0;k<rk.r*1.2;k++){
    const a = -2.2+(R()-.5)*1.6, dd = R()*rk.r*.7;
    x.fillStyle = moss+(.15+R()*.3)+')'; x.beginPath(); x.arc(Math.cos(a)*dd,Math.sin(a)*dd,1+R()*2.5,0,6.283); x.fill();
  }
  x.restore();
}
function poly(x, pts, ox, oy){ x.beginPath(); pts.forEach((p,i) => i ? x.lineTo(p[0]+ox,p[1]+oy) : x.moveTo(p[0]+ox,p[1]+oy)); x.closePath(); }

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
const TEMPERATE = {forest:1, meadow:1, swamp:1};


// ---------- world graphics: ground, rocks, decoration (cached per season) ----------
// Licht kommt einheitlich von oben links (LX, LY). Alles hier wird einmal pro Jahreszeit in g.bg gezeichnet.
const LX = -.6, LY = -.8;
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

// Vulkanland: glühende Lavaspalten, merken sich Leuchtpunkte fürs Licht
function drawLava(x, R){
  const g = G, n = Math.round(g.W*g.H/180000);
  for (let i=0;i<n;i++){
    let px = R()*g.W, py = R()*g.H, a = R()*6.283;
    if (g.sites.some(c => Math.hypot(c.x-px,c.y-py) < 140)) continue;
    const pts = [[px,py]]; for (let k=0;k<6+R()*6;k++){ a += (R()-.5)*1.2; px += Math.cos(a)*(18+R()*22); py += Math.sin(a)*(18+R()*22); pts.push([px,py]); }
    for (const [w,col] of [[26,'rgba(255,70,10,.16)'],[15,'#1e0c0a'],[10,'#e8481a'],[5.4,'#ff8a2a'],[2,'#ffe89a']]){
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
function poly(x, pts, ox, oy){ x.beginPath(); pts.forEach((p,i) => i ? x.lineTo(p[0]+ox,p[1]+oy) : x.moveTo(p[0]+ox,p[1]+oy)); x.closePath(); }

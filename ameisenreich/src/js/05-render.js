// ---------- view helpers ----------
let VW = 800, VH = 600, DPR = Math.min(2, window.devicePixelRatio||1), QUAL = 1;
// Schärfe: höchstens 2-fach, höchstens rund 3,2 Millionen Bildpunkte (große Tablets), und weniger, wenn das Gerät nicht mitkommt
const dprNow = () => Math.max(1, Math.min(2, window.devicePixelRatio||1, Math.sqrt(3.2e6/(VW*VH)))*QUAL);
let langsam = 0; function autoQual(){ if (document.hidden || !G || G.demo) return; langsam = DBG.fps < 34 ? langsam+1 : Math.max(0,langsam-1); if (langsam >= 5 && QUAL > .55 && DPR > 1){ QUAL *= .8; langsam = 0; resize(); } }
setInterval(autoQual, 1000);
// Querformat: Steht das Handy hochkant, wird das ganze Spiel gedreht (auch bei gesperrter Bildschirmdrehung)
const ROT_Q = matchMedia('(orientation:portrait) and (pointer:coarse) and (max-width:700px)');
let ROT = false;
function orient(){ ROT = ROT_Q.matches; document.documentElement.classList.toggle('rot',ROT); document.getElementById('app').classList.toggle('lc', (ROT ? innerWidth : innerHeight) < 520); }
const boxOf = el => { const r = el.getBoundingClientRect(); return ROT ? {width:r.height, height:r.width} : r; };
addEventListener('resize', () => { orient(); resize(); }); orient();
function resize(){
  const r = boxOf(cv);
  VW = Math.max(1,r.width); VH = Math.max(1,r.height);
  DPR = dprNow();
  cv.width = Math.round(VW*DPR); cv.height = Math.round(VH*DPR);
  vignette = null;
  if (G) clampCam();
}
new ResizeObserver(resize).observe(cv);

function clampCam(){
  const g = G;
  const minZ = Math.min(VW/g.W, VH/g.H);
  cam.z = Math.max(minZ, Math.min(3, cam.z));
  const vw = VW/cam.z, vh = VH/cam.z;
  cam.x = vw >= g.W ? (g.W-vw)/2 : Math.max(0, Math.min(g.W-vw, cam.x));
  cam.y = vh >= g.H ? (g.H-vh)/2 : Math.max(0, Math.min(g.H-vh, cam.y));
}

// Duftspuren: Raster weichzeichnen, dann leuchtend überlagern
function updatePher(){
  const g = G, c = g.colonies[0], d = g.pherImg.data, F = c.foodP, Hm = c.homeP, W = g.GW, Hh = g.GH;
  for (let y=0; y<Hh; y++){
    const y0 = y > 0 ? -W : 0, y1 = y < Hh-1 ? W : 0;
    for (let x=0; x<W; x++){
      const i = y*W+x, x0 = x > 0 ? -1 : 0, x1 = x < W-1 ? 1 : 0;
      const f = F[i]*.4 + (F[i+x0]+F[i+x1]+F[i+y0]+F[i+y1])*.15;
      const h = Hm[i]*.4 + (Hm[i+x0]+Hm[i+x1]+Hm[i+y0]+Hm[i+y1])*.15;
      const j = i*4;
      if (f > .02 && f > h*.5){ const a = Math.min(1, Math.sqrt(f)*1.1); d[j]=255; d[j+1]=176+a*50; d[j+2]=70+a*40; d[j+3]=a*170; }
      else if (h > .08){ const a = Math.min(1, Math.sqrt(h)*.5); d[j]=90; d[j+1]=140; d[j+2]=210; d[j+3]=a*38; }
      else d[j+3] = 0;
    }
  }
  g.pherCtx.putImageData(g.pherImg,0,0);
}
function updateFog(){
  const g = G, d = g.fogImg.data;
  for (let i=0, j=0; i<g.fog.length; i++, j+=4){ d[j]=12; d[j+1]=9; d[j+2]=7; d[j+3]=g.fog[i] ? 0 : 245; }
  g.fogCtx.putImageData(g.fogImg,0,0);
  g.fogDirty = false;
}

// Duftspuren als leuchtende Punktketten (nur sichtbarer Ausschnitt)
const TRAIL_B = [[1.1,.22],[1.5,.34],[1.9,.48],[2.3,.62]];
let TRC = null, TRD = null;
function drawTrails(x0,y0,x1,y1){ // weiche, dezente Duftbahn (Gitter → Bild, geglättet hochskaliert)
  const g = G, c = g.colonies[0], F = c.foodP, Hm = c.homeP, W = g.GW;
  const gx0 = Math.max(0,(x0/CELL|0)-1), gy0 = Math.max(0,(y0/CELL|0)-1), gx1 = Math.min(W-1,(x1/CELL|0)+1), gy1 = Math.min(g.GH-1,(y1/CELL|0)+1);
  const w = gx1-gx0+1, h = gy1-gy0+1; if (w < 1 || h < 1) return;
  if (!TRC || TRC.width !== w || TRC.height !== h){ TRC = document.createElement('canvas'); TRC.width = w; TRC.height = h; TRD = TRC.getContext('2d').createImageData(w,h); }
  const d = TRD.data; let any = false;
  for (let y=0;y<h;y++){ let i = (gy0+y)*W+gx0, o = y*w*4;
    for (let x=0;x<w;x++,i++,o+=4){
      const f = F[i], hh = Hm[i];
      if (f > .03 && f > hh*.4){ const a = Math.min(1, Math.sqrt(f)*1.1); d[o]=196; d[o+1]=128; d[o+2]=58; d[o+3]=a*120; any = true; }
      else if (hh > .12){ d[o]=120; d[o+1]=150; d[o+2]=190; d[o+3]=Math.min(1,hh)*38; any = true; }
      else d[o+3] = 0;
    } }
  if (!any) return;
  TRC.getContext('2d').putImageData(TRD,0,0);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(TRC, gx0*CELL, gy0*CELL, w*CELL, h*CELL);
}

// ---------- ant sprites (einmal je Farbe, Kaste und Beinstellung gerendert) ----------
const SPR = {}, SPR_K = 5, SPR_SZ = 22, ANT_VIS = 1.3;   // ANT_VIS: Ameisen größer zeichnen als ihr Sim-Radius   // 22 Welt-Einheiten, 5 px je Einheit
function antSprites(col, spKey){
  const sp = SPECIES[spKey] || SPECIES.rufa, key = col+'|'+(spKey || 'rufa');
  if (SPR[key]) return SPR[key];
  if (PIX_ON()) return SPR[key] = pixelAnt(col, sp);
  const out = {};
  const im = IMG['ant_'+(sp.shape || 'std')] || IMG.ant_std;
  if (im){   // eigene 3D-Ameise (tools/assets3d/creatures.html), 3 Körperformen, Laufzyklus 8 Bilder, Kopf oben
    const fs = im.height, n = Math.round(im.width/fs);
    for (const type of TYPE_IDX){
      out[type] = [];
      for (let f=0; f<n; f++){
        const c = document.createElement('canvas'); c.width = c.height = fs;
        const x = c.getContext('2d');
        x.translate(fs/2,fs/2); x.rotate(Math.PI/2); x.drawImage(im, f*fs, 0, fs, fs, -fs/2, -fs/2, fs, fs);
        x.setTransform(1,0,0,1,0,0);
        const orig = document.createElement('canvas'); orig.width = orig.height = fs; orig.getContext('2d').drawImage(c,0,0);
        // 1) Körperfarbe der Art (Multiplizieren erhält Form), Glanzlichter zurückholen
        x.globalCompositeOperation = 'multiply'; x.fillStyle = sp.col; x.fillRect(0,0,fs,fs);
        x.globalCompositeOperation = 'soft-light'; x.globalAlpha = .45; x.drawImage(orig,0,0); x.globalAlpha = 1;
        x.globalCompositeOperation = 'destination-in'; x.drawImage(orig,0,0);
        // 2) Hinterleib in Volksfarbe, damit man die Völker auseinanderhält
        let [r,g,b] = hex(col); if (type === 'scout'){ r += (255-r)*.25|0; g += (255-g)*.25|0; b += (255-b)*.25|0; }
        const gx = fs*.3, rg = x.createRadialGradient(gx, fs/2, 0, gx, fs/2, fs*.2);
        rg.addColorStop(0,`rgba(${r},${g},${b},1)`); rg.addColorStop(.7,`rgba(${r},${g},${b},.9)`); rg.addColorStop(1,`rgba(${r},${g},${b},0)`);
        x.globalCompositeOperation = 'color'; x.fillStyle = rg; x.fillRect(0,0,fs,fs);
        x.globalCompositeOperation = 'soft-light'; x.fillStyle = rg; x.fillRect(0,0,fs,fs);
        x.globalCompositeOperation = 'destination-in'; x.drawImage(orig,0,0);
        x.globalCompositeOperation = 'source-over';
        out[type].push(toonFrame(c, 26*ANT_VIS*(sp.sz||1)*TYPE_SZ[type]));
      }
    }
    out.photo = true;
    return SPR[key] = out;
  }
  for (const type of TYPE_IDX){
    out[type] = [];
    for (let f=0; f<4; f++){
      const c = document.createElement('canvas'); c.width = c.height = SPR_SZ*SPR_K;
      const x = c.getContext('2d'); x.scale(SPR_K,SPR_K); x.translate(SPR_SZ/2,SPR_SZ/2);
      drawAntBody(x, type, f, col); out[type].push(c);
    }
  }
  return SPR[key] = out;
}
// Pixel-Art-Ameise: Kopf (+x), Brust, Stielchen, Hinterleib in Volksfarbe, 6 Beine im Dreifußgang, Fühler, 1-Pixel-Umriss
function pixelAnt(col, sp){
  const out = {photo:true}, shape = sp.shape || 'std', WB = sp.wa && WBAU[Object.keys(SPECIES).find(k => SPECIES[k] === sp)];   // Verteidigerinnen: eigener Körperbau
  const tone = (c) => { const [r,g,b] = hex(c); const t = (k) => k < 0 ? [r*(1+k)|0, g*(1+k)|0, b*(1+k)|0] : [r+(255-r)*k|0, g+(255-g)*k|0, b+(255-b)*k|0]; return [t(.28), t(-.05), t(-.42), t(-.68)]; };
  for (const type of TYPE_IDX){
    out[type] = [];
    const tm = TYPE_SZ[type], ws = 26*ANT_VIS*(sp.sz||1)*tm;
    const N = Math.max(28, Math.round(ws*pxScale()*2.4)), u = N/24, C = N/2;
    let cc = col; if (type === 'scout') cc = shade(col,.25);
    const bodyCol = type === 'nurse' ? shade(sp.col,.45) : type === 'digger' ? shade(sp.col,-.15) : sp.col;
    if (type === 'honey') cc = '#e9a23b';   // Honigtopf: prall gefüllter, bernsteinfarbener Hinterleib
    const TB = tone(bodyCol), TG = tone(cc), OUT = [26,17,10];
    const big = shape === 'big' || type === 'soldier' || type === 'digger', slim = shape === 'slim';
    for (let f=0; f<4; f++){
      const cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d');
      const img = x.createImageData(N,N), d = img.data, body = new Uint8Array(N*N);
      const put = (px,py,c,isBody) => { px = Math.round(px); py = Math.round(py); if (px < 0 || py < 0 || px >= N || py >= N) return; const o = (py*N+px)*4; d[o]=c[0]; d[o+1]=c[1]; d[o+2]=c[2]; d[o+3]=255; if (isBody) body[py*N+px] = 1; };
      const ell = (cx,cy,rx,ry,T) => { cx = C+cx*u; cy = C+cy*u; rx *= u; ry *= u;
        for (let py=Math.floor(cy-ry); py<=Math.ceil(cy+ry); py++) for (let px=Math.floor(cx-rx); px<=Math.ceil(cx+rx); px++){
          const nx = (px+.5-cx)/rx, ny = (py+.5-cy)/ry, r2 = nx*nx+ny*ny; if (r2 > 1) continue;
          const l = -(nx*.55+ny*.85); put(px,py, r2 > .72 && l < .1 ? T[3] : l > .62 && r2 < .55 ? T[0] : l > -.3 ? T[1] : T[2], true); } };
      const line = (x0,y0,x1,y1,c) => { x0 = C+x0*u; y0 = C+y0*u; x1 = C+x1*u; y1 = C+y1*u; const n = Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))); for (let i=0;i<=n;i++) put(x0+(x1-x0)*i/n, y0+(y1-y0)*i/n, c); };
      // Körper
      const gr = type === 'scout' ? [4.0,3.0] : type === 'nurse' ? [4.2,3.4] : [4.6,3.6];
      if (WB) WB.k(ell,tone); else if (type === 'honey'){ ell(-4.6,0,6.3,5.6,TG); ell(-6.2,-2.2,1.6,1.1,[[255,236,170],[255,236,170],[255,236,170],[255,236,170]]); }
      else ell(-5.6,0,gr[0]*(slim?.92:1),gr[1]*(slim?.85:1),TG);
      if (!WB){ ell(-1.2,0,1.0,.9,TB);
      ell(1.3,0,2.5*(slim?1.1:1),1.6,TB);
      ell(big ? 5.4 : 5.0, 0, big ? 3.1 : 2.4, big ? 3.0 : 2.3, TB); }
      // Umriss um den Körper
      const ol = [];
      for (let py=0;py<N;py++) for (let px=0;px<N;px++){ if (body[py*N+px]) continue;
        if ((px > 0 && body[py*N+px-1]) || (px < N-1 && body[py*N+px+1]) || (py > 0 && body[(py-1)*N+px]) || (py < N-1 && body[(py+1)*N+px])) ol.push([px,py]); }
      for (const [px,py] of ol){ const o = (py*N+px)*4; d[o]=OUT[0]; d[o+1]=OUT[1]; d[o+2]=OUT[2]; d[o+3]=255; }
      // Beine (Dreifußgang), Fühler, Kiefer – dunkle Pixel-Linien
      const sw = Math.sin(f*Math.PI/2)*(type === 'honey' ? .4 : 1.6), spread = WB ? WB.weit : slim ? 9.2 : 7.6, LEG = WB ? hex(WB.bein) : OUT;
      [[2.3,4.6],[1.3,.6],[.3,-4.2]].forEach(([bx,fx],i) => { for (const side of [-1,1]){
        const setA = (i === 1) === (side > 0), w = setA ? sw : -sw;
        const kx = bx+fx*.45+w*.5, ky = side*(spread*.55), ex = bx+fx+w, ey = side*spread;
        if (!body[Math.round(C+ky*u)*N+Math.round(C+kx*u)]) {} if (WB && WB.dick) for (const o of [1/u,-1/u]){ line(bx+o, side*1.2, kx+o, ky, LEG); line(kx+o, ky, ex+o*.6, ey, LEG); } line(bx, side*1.2, kx, ky, LEG); line(kx, ky, ex, ey, LEG); } });
      if (WB) WB.l(line,OUT,1/u);
      const hx = big ? 7.6 : 6.6;
      for (const side of [-1,1]){ line(hx, side*1.1, hx+1.8, side*2.9, OUT); line(hx+1.8, side*2.9, hx+3.2+Math.sin(f)*.3, side*2.2, OUT);
        if (big && !WB) line(hx+.4, side*1.3, hx+1.9, side*.3, OUT); }
      x.putImageData(img,0,0); out[type].push(cv);
    }
  }
  return out;
}
function drawAntBody(x, type, f, col){
  const sol = type === 'soldier', sc = type === 'scout';
  const s = sol ? 1.3 : sc ? .88 : 1;
  const legW = sc ? 1.35 : 1;
  const dark = shade(col,-.45), mid = shade(col,-.1), lite = shade(col,.5);
  // Beine: Dreifuß-Gang, Sätze A/B schwingen gegeneinander
  x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = 'rgba(28,18,10,.95)';
  const sw = Math.sin(f*Math.PI/2)*1.3;
  for (let k=-1;k<=1;k++) for (const side of [-1,1]){
    const setA = (k === 0) === (side > 0), w = (setA ? sw : -sw);
    const bx = k*1.3*s, kx = bx+k*1.4*s+w*.6, ky = side*2.6*s, ex = bx+k*2.6*s+w, ey = side*4.9*s*legW;
    x.lineWidth = .62; x.beginPath(); x.moveTo(bx,side*.4); x.lineTo(kx,ky); x.lineTo(ex,ey); x.stroke();
  }
  // Fühler
  const hx = 2.9*s;
  x.lineWidth = .4; x.beginPath();
  for (const side of [-1,1]){ x.moveTo(hx+.8*s,side*.5*s); x.lineTo(hx+2.4*s,side*1.5*s); x.quadraticCurveTo(hx+3.4*s,side*1.7*s,hx+4*s+Math.sin(f)*.2,side*2.9*s); }
  x.stroke();
  const part = (cx,cy,rx,ry,c0,c1) => {
    const g = x.createRadialGradient(cx-rx*.35,cy-ry*.45,rx*.1,cx,cy,rx*1.15);
    g.addColorStop(0,c0); g.addColorStop(1,c1);
    x.fillStyle = g; x.beginPath(); x.ellipse(cx,cy,rx,ry,0,0,6.283); x.fill();
    x.strokeStyle = 'rgba(10,6,3,.55)'; x.lineWidth = .3; x.stroke();
  };
  // Hinterleib mit Querbändern
  const gx = -3.7*s, grx = (sc ? 2.1 : 2.5)*s, gry = (sc ? 1.55 : 1.9)*s;
  part(gx,0,grx,gry,lite,dark);
  x.strokeStyle = 'rgba(20,12,6,.35)'; x.lineWidth = .3;
  for (let k=1;k<=2;k++){ x.beginPath(); x.ellipse(gx+grx*(.15+k*.25),0,grx*.12,gry*.9,0,-1.3,1.3); x.stroke(); }
  part(-1.45*s,0,.55*s,.5*s,mid,dark);              // Stielchen
  part(.25*s,0,1.65*s,.95*s,lite,dark);             // Brust
  const hr = sol ? 1.85 : 1.3;
  part(hx,0,hr*s*1.05,hr*s*.95,lite,dark);          // Kopf
  // Kiefer
  x.fillStyle = 'rgba(30,18,8,.95)'; x.beginPath();
  for (const side of [-1,1]){ const mx = hx+hr*s*.85; x.moveTo(mx,side*.35*s); x.quadraticCurveTo(mx+(sol?1.6:1)*s,side*(sol?1.3:.9)*s,mx+(sol?1.9:1.2)*s,side*.15*s); x.lineTo(mx+.2,side*.5*s); }
  x.fill();
  // Augen und Glanzlichter
  x.fillStyle = '#0d0805'; x.beginPath(); x.arc(hx+.3*s,-.85*hr*s*.7,.32*s,0,6.283); x.arc(hx+.3*s,.85*hr*s*.7,.32*s,0,6.283); x.fill();
  x.fillStyle = 'rgba(255,255,255,.55)';
  x.beginPath(); x.ellipse(gx-grx*.25,-gry*.45,grx*.38,gry*.2,-.2,0,6.283); x.fill();
  x.beginPath(); x.ellipse(hx-hr*s*.25,-hr*s*.45,hr*s*.3,hr*s*.16,-.2,0,6.283); x.fill();
  x.beginPath(); x.ellipse(0,-.5*s,.7*s,.2*s,0,0,6.283); x.fill();
}

// ---------- particles / effects (laufen in der Sim-Zeit) ----------
const FX_MAX = 700;
function fxPush(p){ const g = G; if (!g || g.demo && g.fx.length > 250) return; if (g.fx.length >= FX_MAX) g.fx.shift(); g.fx.push(p); }
function fxHit(x,y,col){ for (let i=0;i<3;i++){ const a = Math.random()*6.283, v = 30+Math.random()*40; fxPush({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:.22,c:col}); } }
function fxDeath(x,y,col,sp,type,an){
  for (let i=0;i<5;i++){ const a = Math.random()*6.283, v = 10+Math.random()*25; fxPush({k:'bit',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:.6,c:col}); }
  fxPush({k:'corpse',x,y,a:an ?? Math.random()*6.283,t:0,l:14,c:col,sp:sp||'rufa',ty:type||'worker'});
}
function fxKadaver(b,len){ fxPush({k:'corpse',x:b.x,y:b.y,a:b.a || 0,t:0,l:9,bug:b.z ? '' : b.k || (b.kind === 'beetle' ? '' : 'spider'),z:b.z ? b.z.sp : b.kind === 'beetle' ? 'k1' : '',T:b.T,len}); }   // besiegte Gegner kippen um
function fxRing(x,y,col){ fxPush({k:'ring',x,y,t:0,l:.8,c:col}); }
function fxDust(x,y,n,r){ for (let i=0;i<n;i++){ const a = Math.random()*6.283, d = Math.random()*r; fxPush({k:'dust',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:Math.cos(a)*(20+Math.random()*60),vy:Math.sin(a)*(20+Math.random()*60),t:0,l:1+Math.random()*.8,s:6+Math.random()*12}); } }
function fxText(x,y,txt,col){ fxPush({k:'text',x,y,t:0,l:1.6,txt,c:col}); }
function fxStep(dt){
  const f = G.fx; let j = 0;
  for (let i=0;i<f.length;i++){
    const p = f[i]; p.t += dt;
    if (p.t >= p.l) continue;
    if (p.vx !== undefined){ p.x += p.vx*dt; p.y += p.vy*dt; p.vx *= .92; p.vy *= .92; }
    f[j++] = p;
  }
  f.length = j;
}
function fxDraw(layer){
  const g = G;
  for (const p of g.fx){
    const u = p.t/p.l;
    if (layer === 0){
      if (p.k !== 'corpse') continue;
      ctx.globalAlpha = Math.min(1,(1-u)*3)*.9;
      if (p.bug || p.z){ if (p.bug) twFeind(p.bug,p.T,'tot',p.t/.9,p.x,p.y,p.a,p.len); else if (twAn(p.z)) twZeig(p.z,1,'tot',p.t/.9,p.x,p.y,p.a,p.len); continue; }
      const C0 = g.colonies.find(c => c.rev); if (C0 && twAn(p.sp) && twZeig(p.sp,stOf(C0,p.sp),'tot',p.t/.9,p.x,p.y,p.a,26*ANT_VIS*(istBild(p.sp) && !(isG(p.sp) && !isZ(p.sp) && !isK(p.sp)) ? zuGr(p.sp) : SPECIES[p.sp].sz*(TYPE_SZ[p.ty] || 1))*ART_K)) continue;
      const set = antSprites(p.c, p.sp);
      if (set.photo){ // derselbe 3D-Körper, abgedunkelt und auf dem Rücken
        const fr = set[p.ty] ? set[p.ty][0] : set.worker[0]; if (!fr.dead){ const d = document.createElement('canvas'); d.width = fr.width; d.height = fr.height; const x = d.getContext('2d');
          if ('filter' in x) x.filter = 'grayscale(.55) brightness(.5) contrast(1.1)'; x.drawImage(fr,0,0); fr.dead = d; }
        const ws = 26*ANT_VIS*(SPECIES[p.sp] ? SPECIES[p.sp].sz || 1 : 1)*(p.ty === 'soldier' ? 1.3 : 1), k = ws/fr.width;
        ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.a); ctx.scale(k,-k); ctx.drawImage(fr.dead, -fr.width/2, -fr.height/2); ctx.restore(); continue;
      }
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.a); ctx.fillStyle = shade(p.c,-.6);
      ctx.beginPath(); ctx.ellipse(-2.5,0,2,1.4,0,0,6.283); ctx.ellipse(.3,0,1.3,.8,0,0,6.283); ctx.ellipse(2.6,0,1.1,1,0,0,6.283); ctx.fill();
      ctx.strokeStyle = 'rgba(20,12,6,.8)'; ctx.lineWidth = .5; ctx.beginPath();
      for (let k=-1;k<=1;k++){ ctx.moveTo(k,0); ctx.lineTo(k+1.4,2.4); ctx.moveTo(k,0); ctx.lineTo(k+1.4,-2.4); } ctx.stroke();
      ctx.restore(); continue;
    }
    if (p.k === 'corpse') continue;
    if (p.k === 'spark'){ ctx.globalAlpha = 1-u; ctx.strokeStyle = p.c; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-p.vx*.04,p.y-p.vy*.04); ctx.stroke(); }
    else if (p.k === 'bit'){ ctx.globalAlpha = 1-u; ctx.fillStyle = p.c; ctx.fillRect(p.x-.8,p.y-.8,1.6,1.6); }
    else if (p.k === 'ring'){ ctx.globalAlpha = (1-u)*.9; ctx.strokeStyle = p.c; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x,p.y,6+u*26,0,6.283); ctx.stroke(); }
    else if (p.k === 'dust'){ ctx.globalAlpha = (1-u)*.45; ctx.fillStyle = '#b59a78'; ctx.beginPath(); ctx.arc(p.x,p.y,p.s*(.6+u),0,6.283); ctx.fill(); }
    else if (p.k === 'text'){
      ctx.globalAlpha = Math.min(1,(1-u)*2); ctx.font = PIX_ON() ? '700 15px "Fredoka", system-ui, sans-serif' : '800 13px "Fredoka", system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillText(p.txt,p.x+1,p.y-u*30+1); ctx.fillStyle = p.c; ctx.fillText(p.txt,p.x,p.y-u*30);
    }
  }
  ctx.globalAlpha = 1;
}

// ---------- light: Tag/Nacht ----------
const DAY_LEN = 150;
function nightAmount(){
  const g = G; if (!g || settings.daynight === 'off') return 0;
  const p = (g.t/DAY_LEN + .15) % 1;           // Start am Vormittag
  if (p < .55) return 0;
  if (p < .65) return (p-.55)/.1;
  if (p < .9) return 1;
  return 1-(p-.9)/.1;
}
let lightCv = null, lightCtx = null, vignette = null;
const hex2a = a => Math.round(Math.max(0, Math.min(1, a))*255).toString(16).padStart(2,'0');
// Biom-Luft: Glut (Vulkan), Sporen (Höhle), Nebel (Sumpf) – Bildschirmpartikel, kostet fast nichts
function drawBiomeAir(B, z){
  const tt = performance.now()/1000;
  if (B.embers){ ctx.globalCompositeOperation = 'lighter';
    for (let i=0;i<46;i++){ const sp = 18+(i*7)%23, x = (i*97.3 + Math.sin(tt*.7+i)*30) % VW, y = VH - ((tt*sp + i*53.7) % (VH+40)) + 20, f = .5+.5*Math.sin(tt*5+i);
      ctx.fillStyle = `rgba(255,${120+(i*13)%90|0},40,${.35+.5*f})`; ctx.beginPath(); ctx.arc(x, y, 1.2+(i%3)*.6, 0, 6.283); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over'; }
  if (B.spores){ ctx.globalCompositeOperation = 'lighter';
    for (let i=0;i<40;i++){ const x = (i*137.1 + Math.sin(tt*.2+i)*60 + tt*6) % VW, y = (i*89.7 + Math.cos(tt*.17+i*1.4)*50) % VH, f = .5+.5*Math.sin(tt*1.5+i*2.3);
      ctx.fillStyle = ['rgba(90,240,255,','rgba(255,110,230,','rgba(170,255,90,'][i%3]+(.25+.45*f)+')'; ctx.beginPath(); ctx.arc(x, y, 1.4+f, 0, 6.283); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over'; }
  if (B.pools){ for (let i=0;i<5;i++){ const x = ((i*311 + tt*8) % (VW+400)) - 200, y = (i*173) % VH, r = 220+i*30;
      const gr = ctx.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,'rgba(170,210,190,.07)'); gr.addColorStop(1,'rgba(170,210,190,0)'); ctx.fillStyle = gr; ctx.fillRect(x-r,y-r,r*2,r*2); } }
}
function drawLighting(night){
  const g = G, z = cam.z, S = g.S || NEUTRAL, B = BIOMES[g.biome] || BIOMES.forest;
  // Abend- und Morgenrot
  if (night > 0 && night < 1){ ctx.fillStyle = `rgba(255,120,40,${.10*Math.sin(night*Math.PI)})`; ctx.fillRect(0,0,VW,VH); }
  const dark = Math.max(.58*night, B.dark), glowK = Math.min(1, dark*1.6+.15);
  drawBiomeAir(B, z);
  if (dark <= 0) return;
  night = Math.max(night, B.dark/.58*.8);
  const lw = Math.ceil(VW/3), lh = Math.ceil(VH/3);
  if (!lightCv){ lightCv = document.createElement('canvas'); lightCtx = lightCv.getContext('2d'); }
  if (lightCv.width !== lw || lightCv.height !== lh){ lightCv.width = lw; lightCv.height = lh; }
  const L = lightCtx;
  L.globalCompositeOperation = 'source-over'; L.clearRect(0,0,lw,lh);
  L.fillStyle = `rgba(${B.amb[0]},${B.amb[1]},${B.amb[2]},${dark})`; L.fillRect(0,0,lw,lh);
  L.globalCompositeOperation = 'destination-out';
  const hole = (wx,wy,r,a) => {
    const sx = (wx-cam.x)*z/3, sy = (wy-cam.y)*z/3, rr = r*z/3;
    if (sx < -rr || sy < -rr || sx > lw+rr || sy > lh+rr) return;
    const gr = L.createRadialGradient(sx,sy,0,sx,sy,rr); gr.addColorStop(0,`rgba(0,0,0,${a})`); gr.addColorStop(1,'rgba(0,0,0,0)');
    L.fillStyle = gr; L.beginPath(); L.arc(sx,sy,rr,0,6.283); L.fill();
  };
  for (const c of g.colonies) if (c.alive) hole(c.x,c.y,150,.9);
  const tt = performance.now()/1000;
  const vx0 = cam.x-120, vy0 = cam.y-120, vx1 = cam.x+VW/z+120, vy1 = cam.y+VH/z+120;
  const gl = (g.glows || []).filter(o => o.x > vx0 && o.x < vx1 && o.y > vy0 && o.y < vy1);
  for (const o of gl) hole(o.x, o.y, o.r*(1+.08*Math.sin(tt*2+o.x)), .85);
  if (B.dapple) for (let i=0;i<14;i++){ // Sonnenflecken durchs Blätterdach
    const wx = cam.x + ((i*331.7 + Math.sin(tt*.12+i)*40) % (VW/z)), wy = cam.y + ((i*211.3 + Math.cos(tt*.1+i*1.3)*30) % (VH/z));
    hole(wx, wy, 70+30*Math.sin(i*2.1), .75);
  }
  const flies = !S.winter && S.i !== 2 && B.lava !== true;
  if (flies) for (let i=0;i<18;i++){
    const wx = cam.x + ((i*271.3 + Math.sin(tt*.3+i)*60) % (VW/z)), wy = cam.y + ((i*157.9 + Math.cos(tt*.27+i*1.7)*50) % (VH/z));
    const on = .5+.5*Math.sin(tt*2.3+i*4.1); if (on > .3) hole(wx,wy,28,on*.8);
  }
  ctx.imageSmoothingEnabled = true; ctx.drawImage(lightCv,0,0,VW,VH);
  // warmes Licht an den Nesteingängen, Glühwürmchen
  ctx.globalCompositeOperation = 'lighter';
  for (const c of g.colonies){
    if (!c.alive) continue;
    const sx = (c.x-cam.x)*z, sy = (c.y-cam.y)*z, r = 60*z;
    const gr = ctx.createRadialGradient(sx,sy,0,sx,sy,r); gr.addColorStop(0,`rgba(255,170,70,${.35*night})`); gr.addColorStop(1,'rgba(255,140,40,0)');
    ctx.fillStyle = gr; ctx.fillRect(sx-r,sy-r,r*2,r*2);
  }
  for (const o of gl){ // farbiges Leuchten von Pilzen, Kristallen und Lava
    const sx = (o.x-cam.x)*z, sy = (o.y-cam.y)*z, r = o.r*z*.75*(1+.1*Math.sin(tt*2.2+o.y));
    const gr = ctx.createRadialGradient(sx,sy,0,sx,sy,r); gr.addColorStop(0, o.c+hex2a(.2*glowK)); gr.addColorStop(1, o.c+'00');
    ctx.fillStyle = gr; ctx.fillRect(sx-r,sy-r,r*2,r*2);
  }
  if (B.dapple) for (let i=0;i<14;i++){
    const wx = cam.x + ((i*331.7 + Math.sin(tt*.12+i)*40) % (VW/z)), wy = cam.y + ((i*211.3 + Math.cos(tt*.1+i*1.3)*30) % (VH/z));
    const sx = (wx-cam.x)*z, sy = (wy-cam.y)*z, r = (70+30*Math.sin(i*2.1))*z*.8;
    const gr = ctx.createRadialGradient(sx,sy,0,sx,sy,r); gr.addColorStop(0,'rgba(255,240,170,.16)'); gr.addColorStop(1,'rgba(255,240,170,0)');
    ctx.fillStyle = gr; ctx.fillRect(sx-r,sy-r,r*2,r*2);
  }
  if (flies) for (let i=0;i<18;i++){
    const wx = cam.x + ((i*271.3 + Math.sin(tt*.3+i)*60) % (VW/z)), wy = cam.y + ((i*157.9 + Math.cos(tt*.27+i*1.7)*50) % (VH/z));
    const on = .5+.5*Math.sin(tt*2.3+i*4.1); if (on < .3) continue;
    const sx = (wx-cam.x)*z, sy = (wy-cam.y)*z;
    ctx.fillStyle = `rgba(210,255,120,${on*night})`; ctx.beginPath(); ctx.arc(sx,sy,2,0,6.283); ctx.fill();
    ctx.fillStyle = `rgba(190,255,90,${.18*on*night})`; ctx.beginPath(); ctx.arc(sx,sy,9,0,6.283); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
}

// ---------- main render ----------
function render(){
  const g = G, S = season();
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.fillStyle = '#120d09'; ctx.fillRect(0,0,VW,VH);
  if (!g) return;
  if ((g.seasons ? S.i : 1) !== g.bgKey && !g.bgPending){ g.bgPending = true; setTimeout(() => { if (G === g){ renderBackground(); g.bgPending = false; } }, 0); }
  if (!g.bg) return;
  const z = cam.z, tt = performance.now()/1000;
  let shx = 0, shy = 0;
  if (g.shake > 0){ shx = (Math.random()-.5)*g.shake*14; shy = (Math.random()-.5)*g.shake*14; }
  ctx.setTransform(DPR*z,0,0,DPR*z,(-cam.x*z+shx)*DPR,(-cam.y*z+shy)*DPR);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingEnabled = true; ctx.drawImage(g.bg,0,0,g.W,g.H);
  const x0 = cam.x-30, y0 = cam.y-30, x1 = cam.x+VW/z+30, y1 = cam.y+VH/z+30;
  const inView = (x,y) => x>x0 && x<x1 && y>y0 && y<y1;
  const fogOn = !g.demo;

  for (const c of g.colonies) if (c.isPlayer && c.alive && H7()) ctx.drawImage(hugUmfeld(c.qKey), c.x-200, c.y-200, 400, 400);   // Biom der Königin rund um den Hügel
  fxDraw(0);
  if (showPher) drawTrails(x0,y0,x1,y1);
  for (const c of g.colonies){
    if (fogOn && !c.isPlayer && !seen(c.x,c.y)) continue;
    drawNest(c, tt);
  }
  for (const n of g.nests) if (n.x > x0-60 && n.x < x1+60 && n.y > y0-60 && n.y < y1+60 && (!fogOn || seen(n.x,n.y))) drawInsNest(n, tt);
  for (const f of g.foods) if (inView(f.x,f.y)) drawFood(f, tt);
  gBoden();
  for (const s of g.spiders) if (s.kind === 'pit' && inView(s.x,s.y) && (!fogOn || seen(s.x,s.y))) drawPit(s, tt);
  if (g.ev && g.ev.k === 'shoe') drawShoe(g.ev, 0);
  wBoden();

  // Ameisen: Schatten gebündelt, dann Sprites
  const sprites = z >= .55;
  const vis = [];
  for (const c of g.colonies){
    for (const a of c.ants){
      if (a.inn || a.tun > 0 || !inView(a.x,a.y)) continue;
      if (fogOn && !c.isPlayer && !seen(a.x,a.y)) continue;
      vis.push(a);
    }
  }
  if (sprites){
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath();
    for (const a of vis){ const s = TYPE_SZ[a.type]*ANT_VIS; ctx.moveTo(a.x+1.4+5*s, a.y+1.8); ctx.ellipse(a.x+1.4, a.y+1.8, 5*s, 2.1*s, a.a, 0, 6.283); }
    ctx.fill();
    for (const a of vis){
      if (a.sp && a.c.rev && twAn(a.sp)){ const w = 26*ANT_VIS*(istBild(a.sp) && !(isG(a.sp) && !isZ(a.sp) && !isK(a.sp)) ? zuGr(a.sp) : SPECIES[a.sp].sz*TYPE_SZ[a.type])*ART_K, [k,p] = twAkt(a,twGeht(a,a.x,a.y,w,isZ(a.sp) || isK(a.sp) ? 'tier' : 'ameise'),a.pfl > 0,a.carry || a.trag || a.bote); ctx.setTransform(DPR*z,0,0,DPR*z,(-cam.x*z+shx)*DPR,(-cam.y*z+shy)*DPR); if (twZeig(a.sp,stOf(a.c,a.sp),k,p,a.x,a.y,a.a,w)) continue; }
      const set = antSprites(a.sp ? spCol(a) : a.c.color, a.sp || a.c.spKey), frs = set[a.type], fr = frs[(a.ph*(set.photo ? 2 : 1.3)|0) % frs.length];
      const ws = set.photo ? 26*ANT_VIS*(a.sp ? SPECIES[a.sp].sz : a.c.sp.sz || 1)*TYPE_SZ[a.type] : SPR_SZ*ANT_VIS;
      const k = ws/fr.width, ca = Math.cos(a.a), sa = Math.sin(a.a);
      ctx.setTransform(DPR*z*ca*k, DPR*z*sa*k, -DPR*z*sa*k, DPR*z*ca*k, ((a.x-cam.x)*z+shx)*DPR, ((a.y-cam.y)*z+shy)*DPR);
      ctx.drawImage(fr, -fr.width/2, -fr.height/2);
    }
    ctx.setTransform(DPR*z,0,0,DPR*z,(-cam.x*z+shx)*DPR,(-cam.y*z+shy)*DPR);
    // Last und Rang
    for (const a of vis){
      if (a.carry){
        const s = a.type === 'soldier' ? 1.3 : 1, fx = a.x+Math.cos(a.a)*6.8*s, fy = a.y+Math.sin(a.a)*6.8*s;
        if (a.c.rev){ klumpen([[a.ck || 'crumb',fx,fy,a.no || 0]],2.9); continue; }
        const pc = CARRY_SPR[a.ck || 'sugar'];
        if (pc && IMG.atlas){ atl(ctx, pc, fx, fy, 6.5*s, a.a); continue; }
        const col = a.ck ? (FOOD[a.ck]||FOOD.crumb).c : '#f4efe4';
        ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.arc(fx+.8,fy+1,1.8,0,6.283); ctx.fill();
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(fx,fy,1.8,0,6.283); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(fx-.5,fy-.6,.6,0,6.283); ctx.fill();
      }
      if (a.rk){ ctx.fillStyle = a.rk > 1 ? '#ffd37a' : '#e8dcc6'; ctx.beginPath(); ctx.arc(a.x,a.y,1.1+.4*a.rk,0,6.283); ctx.fill(); }
    }
  } else {
    for (const c of g.colonies){
      ctx.fillStyle = c.color; ctx.beginPath();
      for (const a of vis) if (a.c === c){ const r = a.type === 'soldier' ? 3.4 : 2.4; ctx.moveTo(a.x+r,a.y); ctx.arc(a.x,a.y,r,0,6.283); }
      ctx.fill();
    }
  }
  for (const s of g.spiders){
    if (s.kind === 'pit' || !inView(s.x,s.y) || (fogOn && !seen(s.x,s.y))) continue;
    if (s.kind === 'beetle') drawBeetle(s); else drawSpider(s);
  }
  for (const b of g.bugs) if (inView(b.x,b.y) && (!fogOn || seen(b.x,b.y))) b.z ? zZeichnen(b,tt) : drawBug(b, tt);
  for (const n of g.nests) if (inView(n.x,n.y) && (!fogOn || seen(n.x,n.y))) drawInsLabel(n);
  wOben(); zOben(tt); kOben(tt); vOben(tt); fxDraw(1);
  for (const c of g.colonies){
    if (!c.rally || !c.alive) continue;
    if (fogOn && !c.isPlayer) continue;
    drawFlag(c);
  }
  if (g.ev && g.ev.k === 'shoe') drawShoe(g.ev, 1);
  if (fogOn){
    if (g.fogDirty) updateFog();
    ctx.drawImage(g.fogCv,0,0,g.FW*FC,g.FH*FC);
  }
  // Bildschirm: Licht, Wetter, Vignette
  ctx.setTransform(DPR,0,0,DPR,0,0);
  drawLighting(nightAmount());
  drawWeather(S, tt); gHimmel();
  if (!vignette){
    vignette = ctx.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.45,VW/2,VH/2,Math.hypot(VW,VH)*.6);
    vignette.addColorStop(0,'rgba(0,0,0,0)'); vignette.addColorStop(1,'rgba(0,0,0,.38)');
  }
  ctx.fillStyle = vignette; ctx.fillRect(0,0,VW,VH);
}

function drawWeather(S, tt){
  const g = G;
  if (S.winter){
    ctx.fillStyle = 'rgba(214,226,240,.10)'; ctx.fillRect(0,0,VW,VH);
    for (let layer=0; layer<2; layer++){
      ctx.fillStyle = layer ? 'rgba(250,252,255,.9)' : 'rgba(235,242,255,.5)'; ctx.beginPath();
      const n = layer ? 60 : 90, sp = layer ? 46 : 22;
      for (let i=0;i<n;i++){
        const px = (((i*7919.3 + Math.sin(tt*.8+i)*30 + tt*(layer?18:9)) % (VW+40)) + VW+40) % (VW+40) - 20;
        const py = ((i*373.1 + tt*(sp+i%5*6)) % (VH+20)) - 10;
        const r = layer ? 1.6+(i%3)*.7 : .9; ctx.moveTo(px+r,py); ctx.arc(px,py,r,0,6.283);
      }
      ctx.fill();
    }
  } else if (S.i === 2 && g.seasons){
    ctx.fillStyle = 'rgba(190,110,40,.05)'; ctx.fillRect(0,0,VW,VH);
    const cols = ['#c8642c','#d99a35','#9c4424'];
    for (let i=0;i<10;i++){
      const px = (((i*523.7 + tt*(24+i*3) + Math.sin(tt*.9+i)*40) % (VW+60)) + VW+60) % (VW+60) - 30;
      const py = ((i*211.3 + tt*(38+i%4*9)) % (VH+40)) - 20;
      ctx.save(); ctx.translate(px,py); ctx.rotate(tt*1.5+i); ctx.scale(1, Math.abs(Math.sin(tt*2+i))*.7+.3);
      ctx.fillStyle = cols[i%3]; ctx.beginPath(); ctx.ellipse(0,0,7,3.5,0,0,6.283); ctx.fill(); ctx.restore();
    }
  } else if (!g.rain.on){
    // Pollen und Staub im Licht
    ctx.fillStyle = S.i === 0 ? 'rgba(255,240,160,.55)' : 'rgba(255,230,180,.35)'; ctx.beginPath();
    for (let i=0;i<26;i++){
      const px = (((i*331.7 + tt*(6+i%4*2) + Math.sin(tt*.5+i)*25) % (VW+20)) + VW+20) % (VW+20) - 10;
      const py = (((i*197.9 + Math.cos(tt*.4+i*1.3)*20 - tt*(3+i%3)) % (VH+20)) + VH+20) % (VH+20) - 10;
      ctx.moveTo(px+1.3,py); ctx.arc(px,py,1.3,0,6.283);
    }
    ctx.fill();
  }
  if (g.rain.on){
    ctx.fillStyle = 'rgba(40,60,95,.18)'; ctx.fillRect(0,0,VW,VH);
    ctx.strokeStyle = 'rgba(180,210,240,.42)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i=0;i<170;i++){
      const px = ((i*7919.3 + tt*60) % (VW+60)) - 30;
      const py = ((i*104.7*7 + tt*(560+i%7*40)) % (VH+40)) - 20;
      ctx.moveTo(px,py); ctx.lineTo(px-4,py+15);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(190,215,240,.35)'; ctx.beginPath();
    for (let i=0;i<40;i++){
      const ph = (tt*1.7 + i*.37) % 1, px = (i*613.1) % VW, py = (i*389.7) % VH;
      ctx.moveTo(px+ph*9,py); ctx.ellipse(px,py,ph*9,ph*4,0,0,6.283);
    }
    ctx.stroke();
  }
}

const CARRY_SPR = {sugar:'f_sugar2', crumb:'croissant', berry:'f_berry2', leaf:'f_leaf1', aphid:'f_leaf0', cake:'cake', carcass:'f_carc0', fruit:'f_lychee'};
const FRUITS = ['f_apple','f_kiwi','f_lime','f_lychee','f_pome','f_lemon','f_banana'];
function foodSprite(f){
  const k = Math.max(0, f.amount)/f.max, v = f.seed;
  switch (f.kind){
    case 'sugar': return [k > .6 ? 'f_sugar0' : k > .3 ? 'f_sugar1' : 'f_sugar2', 2.7, 1];
    case 'crumb': return ['croissant', 2.6, .5];
    case 'berry': return ['f_berry'+(v%3), 2.4, .6];
    case 'leaf':  return ['f_leaf'+(v%3), 2.6, .55];
    case 'aphid': return ['f_aphid'+(v%2), 4.4, 1];
    case 'cake':  return [v%2 ? 'cake' : 'f_ccake', 2.3, .55];
    case 'carcass': return ['f_carc'+(v%2), 2.5, .6];
    case 'fruit': return [FRUITS[v%FRUITS.length], 2.2, .55];
  }
  return null;
}
function drawFood(f, tt){
  if (f.kind === 'sugar' || f.kind === 'crumb' || f.kind === 'leaf' || f.kind === 'cake') return futter(f);
  const F = FOOD[f.kind], sp = IMG.atlas && foodSprite(f);
  if (sp && ATLAS[sp[0]]){
    const k = Math.max(0, f.amount)/f.max, sc = sp[2] === 1 ? 1 : 1-sp[2]+sp[2]*Math.sqrt(k);
    atl(ctx, sp[0], f.x, f.y, f.r*sp[1]*sc, (f.seed%628)/100, f.kind === 'aphid' ? .55+.45*k : null);
    return;
  }
  if (f.kind === 'aphid'){
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(f.x-18,f.y+13); ctx.quadraticCurveTo(f.x+2,f.y-3,f.x+20,f.y+9); ctx.stroke();
    ctx.strokeStyle = '#5a4630'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(f.x-20,f.y+10); ctx.quadraticCurveTo(f.x,f.y-6,f.x+18,f.y+6); ctx.stroke();
    drawLeafShape(ctx, f.x-10, f.y-6, 8, -.9, '#5f8a2e', 1); drawLeafShape(ctx, f.x+12, f.y-2, 7, -2.4, '#6c9a33', 1);
    const n = Math.ceil(f.amount/8);
    for (let i=0;i<n;i++){
      const t = (i+.5)/12, px = f.x-18+36*t, py = f.y+10-16*t + (i%2?3:-3) + Math.sin(f.seed+i)*2;
      const gr = ctx.createRadialGradient(px-.8,py-.8,.2,px,py,2.8); gr.addColorStop(0,'#d8f59a'); gr.addColorStop(1,'#5f9a2a');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(px,py,2.6,1.8,.4,0,6.283); ctx.fill();
    }
    return;
  }
  if ((f.kind === 'crumb' || f.kind === 'cake') && IMG.atlas){
    const k = .45+.55*Math.sqrt(Math.max(0,f.amount)/f.max);
    atl(ctx, f.kind === 'cake' ? 'cake' : 'croissant', f.x, f.y, f.r*(f.kind === 'cake' ? 2.2 : 2.6)*k, f.seed);
    return;
  }
  ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(f.x+2.5,f.y+3.5,f.r*1.02,f.r*.8,0,0,6.283); ctx.fill();
  if (f.kind === 'sugar'){
    const n = Math.max(1, Math.ceil(f.amount/14));
    for (let i=n-1;i>=0;i--){
      const a = f.seed+i*2.4, d = (i ? Math.sqrt(i)*3.4 : 0);
      const px = f.x+Math.cos(a)*d, py = f.y+Math.sin(a)*d, s = 2.7;
      ctx.fillStyle = '#b9b0a0'; ctx.fillRect(px-s+.8,py-s+.8,s*2,s*2);
      ctx.fillStyle = '#fbf8f1'; ctx.fillRect(px-s,py-s,s*2,s*2);
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(px-s,py-s,s*2,.8);
      ctx.fillStyle = 'rgba(180,170,150,.5)'; ctx.fillRect(px+s-.8,py-s,.8,s*2);
    }
    const sp = .5+.5*Math.sin(tt*3+f.seed);
    ctx.fillStyle = `rgba(255,255,255,${sp*.8})`; ctx.beginPath(); ctx.arc(f.x-2,f.y-3,.9,0,6.283); ctx.fill();
    return;
  }
  if (f.kind === 'berry'){
    const n = Math.max(1, Math.min(5, Math.ceil(f.amount/(F.amt/5))));
    const br = f.r*.55;
    for (let i=0;i<n;i++){
      const a = f.seed+i*2.1, d = i ? br*.95 : 0, px = f.x+Math.cos(a)*d, py = f.y+Math.sin(a)*d;
      const gr = ctx.createRadialGradient(px-br*.35,py-br*.4,br*.1,px,py,br);
      gr.addColorStop(0,'#ff7a8c'); gr.addColorStop(.5,F.c); gr.addColorStop(1,'#5a0f22');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(px,py,br,0,6.283); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(px-br*.35,py-br*.4,br*.22,br*.13,-.6,0,6.283); ctx.fill();
    }
    ctx.strokeStyle = '#4c6b26'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(f.x,f.y-br*.6); ctx.lineTo(f.x+2,f.y-br*1.4); ctx.stroke();
    return;
  }
  if (f.kind === 'leaf'){ drawLeafShape(ctx, f.x, f.y, f.r*1.25, f.seed, F.c, 1); return; }
  // Brotkrümel und Sonstiges: porös mit Licht
  const gr = ctx.createRadialGradient(f.x-f.r*.35,f.y-f.r*.4,f.r*.1,f.x,f.y,f.r*1.1);
  gr.addColorStop(0,shade(F.c,.3)); gr.addColorStop(.6,F.c); gr.addColorStop(1,F.c2);
  ctx.fillStyle = gr; ctx.beginPath();
  for (let k=0;k<9;k++){ const a = k/9*6.283, rr = f.r*(.82+.2*Math.sin(f.seed*7+k*2.3)); k ? ctx.lineTo(f.x+Math.cos(a)*rr,f.y+Math.sin(a)*rr*.85) : ctx.moveTo(f.x+Math.cos(a)*rr,f.y+Math.sin(a)*rr*.85); }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(60,35,15,.35)';
  for (let k=0;k<5;k++){ const a = f.seed*3+k*1.7, d = f.r*.45*((k*.37)%1+.2); ctx.beginPath(); ctx.arc(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d*.8,f.r*.09,0,6.283); ctx.fill(); }
}

function nestSprite(c){
  if (c.spr && c.sprAlive === c.alive) return c.spr;
  const S = 200, k = 2, cvs = document.createElement('canvas'); cvs.width = cvs.height = S*k;
  const x = cvs.getContext('2d'); x.scale(k,k); x.translate(S/2,S/2);
  const nim = c.alive ? IMG.nest : IMG.nest_dead;
  if (nim){ // eigener 3D-Ameisenhügel (Nadeln, Erde, Zweige)
    x.drawImage(nim, -S*.42, -S*.42, S*.84, S*.84);
    const hg = x.createRadialGradient(1,1,0,0,0,10); hg.addColorStop(0,'#040201'); hg.addColorStop(.75,'#160d06'); hg.addColorStop(1,'rgba(30,20,10,0)');
    x.fillStyle = hg; x.beginPath(); x.ellipse(0,0,10,8,0,0,6.283); x.fill();
    c.sprAlive = c.alive; return c.spr = toonFrame(cvs, 200);
  }
  const R = mulberry32(((c.x*7+c.y*13)|0) + 3);
  // Erdhügel aus ausgegrabenen Erdkrümeln: Schatten, dunkler Körper, Körner mit Licht
  const sg = x.createRadialGradient(6,8,25,6,8,80); sg.addColorStop(0,'rgba(0,0,0,.4)'); sg.addColorStop(1,'rgba(0,0,0,0)');
  x.fillStyle = sg; x.beginPath(); x.arc(6,8,80,0,6.283); x.fill();
  const mg = x.createRadialGradient(-10,-12,8,0,0,60);
  mg.addColorStop(0, c.alive ? '#6e5236' : '#3f3125'); mg.addColorStop(.45, c.alive ? '#4f3a26' : '#2c221a'); mg.addColorStop(1,'rgba(50,36,24,0)');
  x.fillStyle = mg; x.beginPath(); x.arc(0,0,70,0,6.283); x.fill();
  const grains = [];
  for (let i=0;i<2200;i++){ const a = R()*6.283, d = Math.pow(R(),.85)*62; if (d > 40 && R() < (d-40)/24) continue; grains.push([Math.cos(a)*d, Math.sin(a)*d, .45+R()*R()*1.5, R()]); }
  grains.sort((p,q) => p[1]-q[1]);
  for (const [px,py,s,v] of grains){
    const h = Math.max(0,1-Math.hypot(px,py)/62), b = 55+h*80+v*45|0;
    x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.arc(px+s*.35,py+s*.45,s,0,6.283); x.fill();
    const gg = x.createRadialGradient(px-s*.4,py-s*.45,s*.1,px,py,s);
    gg.addColorStop(0,`rgb(${b+40},${b+22|0},${b*.65|0})`); gg.addColorStop(1,`rgb(${b*.55|0},${b*.38|0},${b*.24|0})`);
    x.fillStyle = gg; x.beginPath(); x.arc(px,py,s,0,6.283); x.fill();
  }
  // Eingänge
  const holes = c.alive ? [[0,0,8.5,6.5],[19,-13,4,3],[-17,15,3.5,2.8]] : [[0,0,6,4]];
  for (const [hx,hy,rx,ry] of holes){
    const hg = x.createRadialGradient(hx+1,hy+1,0,hx,hy,rx*1.25); hg.addColorStop(0,'#040201'); hg.addColorStop(.75,'#160d06'); hg.addColorStop(1,'rgba(30,20,10,0)');
    x.fillStyle = hg; x.beginPath(); x.ellipse(hx,hy,rx*1.25,ry*1.25,0,0,6.283); x.fill();
  }
  c.sprAlive = c.alive;
  return c.spr = cvs;
}
function drawNest(c, tt){
  const r = 34;
  ctx.drawImage(c.alive && H7() ? hugOben(c.qKey) : nestSprite(c), c.x-100, c.y-100, 200, 200);
  if (!c.alive) return;
  const pulse = .5+.5*Math.sin(tt*2+c.x);
  const rg = ctx.createRadialGradient(c.x,c.y,r+4,c.x,c.y,r+26); rg.addColorStop(0,'rgba(0,0,0,0)'); rg.addColorStop(.5,c.color); rg.addColorStop(1,'rgba(0,0,0,0)');
  ctx.globalAlpha = .18+.14*pulse; ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(c.x,c.y,r+26,0,6.283); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(c.x,c.y,2.6,0,6.283); ctx.fill();
  // Fähnchen der Kolonie
  const fx = c.x+26, fy = c.y-22, wv = Math.sin(tt*3+c.y)*2;
  ctx.strokeStyle = '#2a1d12'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(fx,fy+16); ctx.lineTo(fx,fy-12); ctx.stroke();
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.moveTo(fx,fy-12); ctx.quadraticCurveTo(fx+8,fy-10+wv,fx+15,fy-8); ctx.lineTo(fx,fy-3); ctx.fill();
  const w = 56, frac = Math.max(0,c.hp/c.maxHp), by = c.y-r-22;
  ctx.fillStyle = 'rgba(10,6,3,.7)'; roundRect(c.x-w/2-2,by-1,w+4,7,3.5); ctx.fill();
  ctx.fillStyle = frac > .35 ? '#93c45d' : '#e0573f'; roundRect(c.x-w/2,by,Math.max(2,w*frac),5,2.5); ctx.fill();
  if (cam.z > .7){
    ctx.font = PIX_ON() ? '700 13px "Fredoka", system-ui, sans-serif' : '800 12px "Fredoka", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillText(c.name, c.x+1, c.y+r+27);
    ctx.fillStyle = c.color; ctx.fillText(c.name, c.x, c.y+r+26);
  }
}
function roundRect(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }

// Wolfsspinne: 8 Laufbilder, einmal gerendert (Kopf zeigt nach +x)
let SPIDER = null;
function spiderSprites(){
  if (SPIDER) return SPIDER;
  SPIDER = [];
  if (IMG.spider_walk){ // eigene 3D-Wolfsspinne, 8 Bilder, Kopf oben → nach +x drehen
    const im = IMG.spider_walk, fs = im.height;
    for (let f=0; f<8; f++){ const c = document.createElement('canvas'); c.width = c.height = fs; const x = c.getContext('2d');
      x.translate(fs/2,fs/2); x.rotate(Math.PI/2); x.drawImage(im, f*fs, 0, fs, fs, -fs/2, -fs/2, fs, fs); SPIDER.push(toonFrame(c, 104)); }
    SPIDER.photo = true; return SPIDER;
  }
  const K = 4, SZ = 80;
  for (let f=0; f<8; f++){
    const c = document.createElement('canvas'); c.width = c.height = SZ*K;
    const x = c.getContext('2d'); x.scale(K,K); x.translate(SZ/2,SZ/2); x.lineCap = 'round'; x.lineJoin = 'round';
    const ph = f/8*Math.PI*2;
    // Beine: 4 Paare, gebändert, Knie erhöht (Glanz)
    for (let side=-1; side<=1; side+=2) for (let k=0;k<4;k++){
      const alt = (k%2 === 0) === (side > 0) ? 1 : -1, sw = Math.sin(ph)*alt*.22;
      const ang = side*(.55+k*.62) + sw, bx = 5-k*2.6, by = side*2.2;
      const L1 = k === 0 || k === 3 ? 15 : 13, L2 = L1*1.05;
      const kx = bx+Math.cos(ang)*L1, ky = by+Math.sin(ang)*L1;
      const a2 = ang + side*(k < 2 ? -.5 : .5), ex = kx+Math.cos(a2)*L2, ey = ky+Math.sin(a2)*L2;
      for (const [w,col] of [[3.4,'#1a120d'],[2.3,'#5a4636']]){
        x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(bx,by); x.lineTo(kx,ky); x.lineTo(ex,ey); x.stroke();
      }
      x.strokeStyle = '#2a1d15'; x.lineWidth = 2.5;
      for (const t of [.35,.7]){ x.beginPath(); x.moveTo(bx+(kx-bx)*t-.4, by+(ky-by)*t-.4); x.lineTo(bx+(kx-bx)*(t+.08), by+(ky-by)*(t+.08)); x.stroke(); x.beginPath(); x.moveTo(kx+(ex-kx)*t, ky+(ey-ky)*t); x.lineTo(kx+(ex-kx)*(t+.08), ky+(ey-ky)*(t+.08)); x.stroke(); }
      x.fillStyle = '#8a735c'; x.beginPath(); x.arc(kx,ky,1.3,0,6.283); x.fill();
      x.strokeStyle = 'rgba(200,180,150,.35)'; x.lineWidth = .4; x.beginPath();
      for (let h=0;h<5;h++){ const t = .15+h*.17, hx = bx+(kx-bx)*t, hy = by+(ky-by)*t; x.moveTo(hx,hy); x.lineTo(hx+Math.cos(ang+side*1.4)*1.8, hy+Math.sin(ang+side*1.4)*1.8); }
      x.stroke();
    }
    const part = (cx,cy,rx,ry,c0,c1) => { const g = x.createRadialGradient(cx-rx*.3,cy-ry*.35,rx*.1,cx,cy,rx*1.1); g.addColorStop(0,c0); g.addColorStop(1,c1); x.fillStyle = g; x.beginPath(); x.ellipse(cx,cy,rx,ry,0,0,6.283); x.fill(); };
    // Hinterleib mit Herzzeichnung
    part(-10,0,12,9,'#7d654f','#241a13');
    x.fillStyle = 'rgba(25,17,12,.75)'; x.beginPath(); x.moveTo(-1,0); x.quadraticCurveTo(-8,-3.2,-17,0); x.quadraticCurveTo(-8,3.2,-1,0); x.fill();
    x.fillStyle = 'rgba(200,175,140,.35)';
    for (let k=0;k<4;k++){ x.beginPath(); x.arc(-6-k*3.4,-4.2+k*.4,.9,0,6.283); x.arc(-6-k*3.4,4.2-k*.4,.9,0,6.283); x.fill(); }
    // Kopfbrust mit hellem Mittelband und dunklen Strahlen
    part(5,0,7.5,6.5,'#8a7058','#2a1e16');
    x.strokeStyle = 'rgba(20,14,10,.55)'; x.lineWidth = .8;
    for (let k=0;k<6;k++){ const a = k/6*Math.PI*2; x.beginPath(); x.moveTo(5+Math.cos(a)*2,Math.sin(a)*2); x.lineTo(5+Math.cos(a)*6.5,Math.sin(a)*5.6); x.stroke(); }
    x.fillStyle = 'rgba(215,190,150,.6)'; x.beginPath(); x.ellipse(5,0,6,1.4,0,0,6.283); x.fill();
    // Augen und Kieferklauen
    x.fillStyle = '#050302'; x.beginPath(); x.arc(10.6,-1.6,1.3,0,6.283); x.arc(10.6,1.6,1.3,0,6.283); x.arc(9,-3,.8,0,6.283); x.arc(9,3,.8,0,6.283); x.arc(11.6,-.6,.6,0,6.283); x.arc(11.6,.6,.6,0,6.283); x.fill();
    x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(10.3,-1.9,.4,0,6.283); x.arc(10.3,1.3,.4,0,6.283); x.fill();
    x.fillStyle = '#20160f'; x.beginPath(); x.ellipse(12.6,-1.4,1.6,1.1,.3,0,6.283); x.ellipse(12.6,1.4,1.6,1.1,-.3,0,6.283); x.fill();
    SPIDER.push(c);
  }
  return SPIDER;
}
function drawSpider(s){
  const [ak,ap] = s.akt || twAkt(s,twGeht(s,s.x,s.y,122,'wolf')), sp = IMG.wolf_lauf ? null : spiderSprites();
  if (!sp){ oval(ctx,s.x+3,s.y+5,30,20,s.a,'rgba(0,0,0,.24)'); twStreif('wolf',ak,ap,s.x,s.y,s.a,122); }
  else if (!sp.photo){ ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(s.x+5,s.y+7,26,19,s.a,0,6.283); ctx.fill(); }
  if (sp){ const fr = sp[((s.ph*1.6)|0)&7], k = 80/fr.width*(sp.photo ? 1.3 : 1.15);
  ctx.save(); ctx.translate(s.x,s.y); ctx.rotate(s.a); ctx.scale(k,k); ctx.drawImage(fr,-fr.width/2,-fr.height/2); ctx.restore(); }
  if (s.hp < s.maxHp){
    ctx.fillStyle = 'rgba(0,0,0,.65)'; roundRect(s.x-17,s.y-30,34,5,2.5); ctx.fill();
    ctx.fillStyle = '#e0573f'; roundRect(s.x-16,s.y-29,Math.max(2,32*s.hp/s.maxHp),3,1.5); ctx.fill();
  }
}

let BEETLE = null;
function drawBeetle(s){
  if (!BEETLE && IMG.beetle_walk){ const im = IMG.beetle_walk, fs = im.height; BEETLE = [];
    for (let f=0; f<8; f++){ const c = document.createElement('canvas'); c.width = c.height = fs; const x = c.getContext('2d'); x.translate(fs/2,fs/2); x.rotate(Math.PI/2); x.drawImage(im, f*fs, 0, fs, fs, -fs/2, -fs/2, fs, fs); BEETLE.push(toonFrame(c, 64)); } }
  const [ak,ap] = twAkt(s,twGeht(s,s.x,s.y,68,'tier')); if (twAn('k1') && twZeig('k1',2,ak,ap,s.x,s.y,s.a,68)){}
  else if (BEETLE){ const fr = BEETLE[((s.ph*1.6)|0)&7], k = 64/fr.width; ctx.save(); ctx.translate(s.x,s.y); ctx.rotate(s.a); ctx.scale(k,k); ctx.drawImage(fr,-fr.width/2,-fr.height/2); ctx.restore(); }
  else { ctx.fillStyle = '#241c33'; ctx.beginPath(); ctx.ellipse(s.x,s.y,16,10,s.a,0,6.283); ctx.fill(); }
  if (s.hp < s.maxHp){ ctx.fillStyle = 'rgba(0,0,0,.65)'; roundRect(s.x-17,s.y-26,34,5,2.5); ctx.fill(); ctx.fillStyle = '#e0573f'; roundRect(s.x-16,s.y-25,Math.max(2,32*s.hp/s.maxHp),3,1.5); ctx.fill(); }
}
// Sandtrichter als Höhenbild gerechnet: loser Rand, rutschende Stufen, Körner, Licht von oben links
const PITB = []; function pitBild(k){
  if (PITB[k]) return PITB[k]; const N = 240, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), I = x.createImageData(N,N), d = I.data, h = new Float32Array(N*N), E = N/3.2;
  for (let j=0;j<N;j++) for (let i=0;i<N;i++){ const u = (i-N/2)/E, v = (j-N/2)/E, a = Math.atan2(v,u), q = fbm(Math.cos(a)*2+9+k*7,Math.sin(a)*2+9,k+3), r = Math.hypot(u,v)*(1.12-.24*q); let z;
    if (r < 1){ z = -1.04+r*1.25+.028*Math.sin(r*24+q*9)+.05*fbm(Math.cos(a)*7+20,Math.sin(a)*7+r*1.5+20,k+5); } else z = .1+.16*Math.exp(-((r-1.08)**2)*55)-.1*Math.min(1,(r-1)*2.6); h[j*N+i] = z+(fbm(i/5,j/5,k+8)-.5)*.045+(hash2(i>>1,j>>1,k)-.5)*.02; }
  for (let j=0;j<N;j++) for (let i=0;i<N;i++){ const o = (j*N+i)*4, u = (i-N/2)/E, v = (j-N/2)/E, r = Math.hypot(u,v), gx = h[j*N+Math.min(N-1,i+1)]-h[j*N+Math.max(0,i-1)], gy = h[Math.min(N-1,j+1)*N+i]-h[Math.max(0,j-1)*N+i], l = Math.max(.12,.72-(gx*.8+gy*1.05)*-13*.5)*(r < 1 ? .5+.5*Math.min(1,r*1.15) : 1), g = (hash2(i,j,k+2)-.5)*22;
    d[o] = Math.min(255,222*l+g); d[o+1] = Math.min(255,182*l+g); d[o+2] = Math.min(255,122*l+g*.8); d[o+3] = 255*Math.max(0,Math.min(1,(1.52-r-(fbm(i/9,j/9,k+4)-.5)*.35)*3.2)); }
  x.putImageData(I,0,0); return PITB[k] = c; }
function drawPit(s, tt){
  if (s.big){ ctx.save(); ctx.translate(s.x,s.y); ctx.scale(s.big,s.big); ctx.translate(-s.x,-s.y); drawPit({...s,big:0},tt); ctx.restore(); return; }
  const R = PIT_R*1.15, x = s.x, y = s.y, b = pitBild((s.x*7+s.y*3|0)&3), w = R*3.2; ctx.drawImage(b,x-w/2,y-w/2,w,w);
  const m = Math.sin(tt*3+s.x)*.25; ctx.lineCap = 'round';   // Kopf und schnappende Kiefer, halb im Sand
  ctx.fillStyle = '#2a1a0e'; ctx.beginPath(); ctx.ellipse(x,y+3,4.6,3.6,0,0,6.283); ctx.fill(); ctx.fillStyle = '#6a4526'; ctx.beginPath(); ctx.ellipse(x,y+2.4,3.6,2.5,0,0,6.283); ctx.fill();
  for (const [c,l] of [['#1c0f07',3],['#a86a34',1.5]]){ ctx.strokeStyle = c; ctx.lineWidth = l; for (const k of [-1,1]){ ctx.beginPath(); ctx.moveTo(x+k*2, y+1); ctx.quadraticCurveTo(x+k*(7+m*4), y-4, x+k*(2-m*3), y-10); ctx.stroke(); } }
  if (s.hp < s.maxHp){ ctx.fillStyle = 'rgba(0,0,0,.65)'; roundRect(s.x-17,s.y-PIT_R-8,34,5,2.5); ctx.fill(); ctx.fillStyle = '#e0573f'; roundRect(s.x-16,s.y-PIT_R-7,Math.max(2,32*s.hp/s.maxHp),3,1.5); ctx.fill(); }
}

function drawShoe(ev, layer){
  const u = ev.t/ev.warn;
  if (layer === 0 && ev.phase === 'warn'){
    const r = ev.r*(.5+.5*u);
    const gr = ctx.createRadialGradient(ev.x,ev.y,r*.2,ev.x,ev.y,r);
    gr.addColorStop(0,`rgba(0,0,0,${.15+.5*u})`); gr.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(ev.x,ev.y,r*1.35,r,ev.a,0,6.283); ctx.fill();
    ctx.strokeStyle = `rgba(224,87,63,${.4+.4*Math.sin(ev.t*12)})`; ctx.lineWidth = 2; ctx.setLineDash([8,6]);
    ctx.beginPath(); ctx.ellipse(ev.x,ev.y,ev.r*1.35,ev.r,ev.a,0,6.283); ctx.stroke(); ctx.setLineDash([]);
  }
  if (layer === 1 && ev.phase === 'stomp'){
    const a = Math.max(0, 1-ev.t/1.2);
    ctx.save(); ctx.translate(ev.x,ev.y); ctx.rotate(ev.a); ctx.globalAlpha = a;
    ctx.fillStyle = '#2b2622'; ctx.beginPath(); ctx.ellipse(0,0,ev.r*1.35,ev.r*.95,0,0,6.283); ctx.fill();
    ctx.strokeStyle = '#4a433c'; ctx.lineWidth = 4;
    for (let k=-4;k<=4;k++){ ctx.beginPath(); ctx.moveTo(k*ev.r*.26,-ev.r*.75); ctx.lineTo(k*ev.r*.26+8,ev.r*.75); ctx.stroke(); }
    ctx.restore(); ctx.globalAlpha = 1;
  }
}

function drawFlag(c){
  const {x,y} = c.rally;
  if (c.isPlayer){
    ctx.strokeStyle = 'rgba(239,166,60,.35)'; ctx.lineWidth = 1.5/cam.z; ctx.setLineDash([6/cam.z,6/cam.z]);
    ctx.beginPath(); ctx.moveTo(c.x,c.y); ctx.lineTo(x,y); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.strokeStyle = '#e8dcc6'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y-22); ctx.stroke();
  ctx.fillStyle = c.color; ctx.beginPath(); ctx.moveTo(x,y-22); ctx.lineTo(x+13,y-18); ctx.lineTo(x,y-13); ctx.fill();
  ctx.strokeStyle = c.color; ctx.globalAlpha = .5; ctx.beginPath(); ctx.arc(x,y,30,0,6.283); ctx.stroke(); ctx.globalAlpha = 1;
}

function renderMini(){
  const g = G, mw = mini.width, mh = mini.height, sx = mw/g.W, sy = mh/g.H;
  mctx.setTransform(1,0,0,1,0,0);
  mctx.imageSmoothingEnabled = true;
  mctx.drawImage(g.bg,0,0,mw,mh);
  for (const f of g.foods){ mctx.fillStyle = FOOD[f.kind].c; mctx.fillRect(f.x*sx-1.5,f.y*sy-1.5,3,3); }
  for (const c of g.colonies){
    if (!g.demo && !c.isPlayer && !seen(c.x,c.y)) continue;
    mctx.fillStyle = c.color;
    for (let i=0;i<c.ants.length;i+=2){ const a = c.ants[i]; if (!g.demo && !c.isPlayer && !seen(a.x,a.y)) continue; mctx.fillRect(a.x*sx,a.y*sy,1.5,1.5); }
    if (c.alive){ mctx.beginPath(); mctx.arc(c.x*sx,c.y*sy,4.5,0,6.283); mctx.fill(); mctx.strokeStyle = '#120d09'; mctx.lineWidth = 1.5; mctx.stroke(); }
  }
  mctx.fillStyle = '#ff7a5c'; for (const b of g.bugs) if (!b.z && (g.demo || seen(b.x,b.y))) mctx.fillRect(b.x*sx,b.y*sy,2,2);
  zMini(mctx,sx,sy);
  for (const n of g.nests) if (g.demo || seen(n.x,n.y)){ const x = n.x*sx, y = n.y*sy; mctx.fillStyle = '#e0573f'; mctx.beginPath(); mctx.moveTo(x,y-6); mctx.lineTo(x+6,y+5); mctx.lineTo(x-6,y+5); mctx.closePath(); mctx.fill(); mctx.strokeStyle = '#120d09'; mctx.lineWidth = 1.5; mctx.stroke(); }
  for (const s of g.spiders){ if (!g.demo && !seen(s.x,s.y)) continue; mctx.fillStyle = '#fff'; mctx.fillRect(s.x*sx-2,s.y*sy-2,4,4); }
  if (g.ev && g.ev.k === 'shoe'){ mctx.strokeStyle = '#e0573f'; mctx.lineWidth = 2; mctx.beginPath(); mctx.arc(g.ev.x*sx,g.ev.y*sy,6,0,6.283); mctx.stroke(); }
  if (!g.demo){ if (g.fogDirty) updateFog(); mctx.drawImage(g.fogCv,0,0,mw,mh); }
  mctx.strokeStyle = '#f3e7d3'; mctx.lineWidth = 1.5;
  mctx.strokeRect(cam.x*sx, cam.y*sy, VW/cam.z*sx, VH/cam.z*sy);
}

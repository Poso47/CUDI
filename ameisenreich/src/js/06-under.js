// ---------- Bau-Ansicht: Ameisenfarm-Kasten mit Erde, Gängen und Kammern ----------
let underBg = null, underKey = '', underAnts = [], carriers = [], worms = null, distCache = {};
function nestLayout(){
  const side = VW >= 760 ? 300 : 0, pad = 10;
  const ts = Math.max(8, Math.floor(Math.min((VW-side-2*pad)/(NW+1.4), (VH-2*pad)/(NH+3.6))));
  const fr = Math.max(7, Math.min(16, Math.round(ts*.6))), sky = Math.round(ts*2.2), W = NW*ts, H = NH*ts;
  const ox = Math.round((VW-side-W)/2), oy = side ? Math.round((VH-H-sky)/2 + sky*.5 + 2) : sky+fr+8;
  return {ts, fr, sky, W, H, ox, oy, rx:0, ry:0};
}
const tileC = (L,i) => ({x:L.ox+(i%NW+.5)*L.ts, y:L.oy+(((i/NW)|0)+.5)*L.ts});
function nestPick(sx,sy){ const L = nestLayout(), x = Math.floor((sx-L.ox)/L.ts), y = Math.floor((sy-L.oy)/L.ts); return inNest(x,y) ? {x,y} : null; }
function renderUnderBg(c,S){
  const B = BIOMES[G.biome] || BIOMES.forest, L = nestLayout(), N = c.nest;
  const key = VW+'x'+VH+'x'+DPR+'x'+S.i+'x'+G.biome+'x'+N.ver+'x'+!!IMG.ground_summer;
  if (key === underKey) return;
  underKey = key;
  const cv2 = document.createElement('canvas'); cv2.width = Math.round(VW*DPR); cv2.height = Math.round(VH*DPR);
  const x = cv2.getContext('2d'); x.scale(DPR,DPR);
  const R = mulberry32(11), {ts, fr, sky, W, H, ox, oy} = L, t = N.t, it = N.it;
  // Raum hinter dem Kasten
  let gr = x.createRadialGradient(VW/2, VH/2, 0, VW/2, VH/2, Math.max(VW,VH)*.7); gr.addColorStop(0,'#2b2119'); gr.addColorStop(1,'#110c08');
  x.fillStyle = gr; x.fillRect(0,0,VW,VH);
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
  // Erde: Schichten, Fototextur, Krümel
  { // Erdfarben je Feld in ein Mini-Bild, weich hochskaliert: fließende Schichten statt Kacheln
    const m = document.createElement('canvas'); m.width = NW; m.height = NH; const mx2 = m.getContext('2d'), img = mx2.createImageData(NW,NH);
    for (let y=0;y<NH;y++) for (let xx=0;xx<NW;xx++){
      const d = y/NH, i = nIdx(xx,y), j = (R()-.5)*8, o = i*4, band = Math.sin(y*.9+xx*.15)*5;
      let r = 96-d*46+j+band, gg = 68-d*32+j*.8+band*.7, bb = 44-d*22+j*.6;
      if (t[i] === 2){ r += 30; gg += 4; bb -= 6; }
      img.data[o] = r; img.data[o+1] = gg; img.data[o+2] = bb; img.data[o+3] = 255;
    }
    mx2.putImageData(img,0,0);
    x.save(); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.filter = 'blur('+(ts*.35)+'px)';
    x.drawImage(m, ox-ts*.5, oy-ts*.5, W+ts, H+ts); x.restore();
  }
  if (IMG.ground_summer){ const p = x.createPattern(IMG.ground_summer,'repeat'); p.setTransform(new DOMMatrix().scale(.5));
    x.save(); x.globalCompositeOperation = 'overlay'; x.globalAlpha = .55; x.fillStyle = p; x.fillRect(ox, oy, W, H); x.restore(); }
  for (let k=0;k<NW*NH*1.6;k++){ x.fillStyle = R() < .5 ? 'rgba(150,118,84,.45)' : 'rgba(18,11,6,.35)'; const r = .6+R()*R()*2.4; x.beginPath(); x.arc(ox+R()*W, oy+R()*H, r, 0, 6.283); x.fill(); }
  // Grasnarbe
  x.strokeStyle = S.i === 3 ? '#e8eef3' : S.i === 2 ? '#a78a3c' : '#5f8f36'; x.lineWidth = 1.6; x.beginPath();
  for (let px=ox; px<ox+W; px+=2+R()*3){ if (Math.abs(px-mx) < ts*2.4) continue; x.moveTo(px, oy); x.lineTo(px+(R()-.5)*4, oy-3-R()*ts*.5); }
  x.stroke();
  if (S.i === 3){ x.fillStyle = '#eef3f7'; x.fillRect(ox, oy-3, W, 3); }
  // Wurzeln
  x.lineCap = 'round';
  for (let pass=0; pass<2; pass++){
    x.strokeStyle = pass ? '#8a5f37' : '#2a170a'; x.lineWidth = ts*(pass ? .2 : .32);
    for (let i=0;i<t.length;i++) if (t[i] === 4){
      const a = tileC(L,i), y = (i/NW)|0, xx = i%NW;
      x.beginPath(); x.moveTo(a.x, y === 0 ? oy-2 : a.y);
      for (const [dx,dy] of [[0,1],[-1,1],[1,1]]) if (inNest(xx+dx,y+dy) && t[nIdx(xx+dx,y+dy)] === 4){ const b = tileC(L,nIdx(xx+dx,y+dy)); x.lineTo(b.x,b.y); x.moveTo(a.x,a.y); }
      if (y === 0) x.lineTo(a.x, a.y);
      x.stroke();
    }
  }
  // Steine: zusammenhängende Felsbrocken mit Kontur, Schattierung und Rissen
  const isS = (xx,y) => inNest(xx,y) && t[nIdx(xx,y)] === 3;
  const rock = (i,e) => { const xx = i%NW, y = (i/NW)|0, px = ox+xx*ts, py = oy+y*ts, r = ts*.55;
    const L_ = isS(xx-1,y), R_ = isS(xx+1,y), U = isS(xx,y-1), D = isS(xx,y+1);
    x.roundRect(px-e, py-e, ts+e*2, ts+e*2, [(!L_&&!U)?r:0, (!R_&&!U)?r:0, (!R_&&!D)?r:0, (!L_&&!D)?r:0]); };
  x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); for (let i=0;i<t.length;i++) if (t[i] === 3){ x.save(); x.translate(2,3); rock(i,0); x.restore(); } x.fill();
  x.fillStyle = '#1a1612'; x.beginPath(); for (let i=0;i<t.length;i++) if (t[i] === 3) rock(i,1.5); x.fill();
  const rg = x.createLinearGradient(0,oy,0,oy+H); rg.addColorStop(0,'#9a958b'); rg.addColorStop(1,'#6e6a62');
  x.fillStyle = rg; x.beginPath(); for (let i=0;i<t.length;i++) if (t[i] === 3) rock(i,0); x.fill();
  for (let i=0;i<t.length;i++) if (t[i] === 3){ const xx = i%NW, y = (i/NW)|0, a = tileC(L,i), Rr = mulberry32(i*7+3);
    if (!isS(xx,y-1)){ x.fillStyle = 'rgba(232,226,214,.55)'; x.beginPath(); x.ellipse(a.x-ts*.08, a.y-ts*.22, ts*.32, ts*.12, -.15, 0, 6.283); x.fill(); }
    if (!isS(xx,y+1)){ x.fillStyle = 'rgba(30,26,22,.35)'; x.fillRect(a.x-ts*.5, a.y+ts*.25, ts, ts*.25); }
    if (Rr() < .45){ x.strokeStyle = 'rgba(30,26,22,.6)'; x.lineWidth = 1; x.beginPath(); x.moveTo(a.x-ts*.3, a.y+(Rr()-.5)*ts*.4); x.lineTo(a.x, a.y+(Rr()-.5)*ts*.3); x.lineTo(a.x+ts*.25, a.y+(Rr()-.5)*ts*.5); x.stroke(); }
  }
  // Fundstücke
  for (let i=0;i<t.length;i++) if (it[i] && t[i]){
    const a = tileC(L,i), s = ts/20;
    if (it[i] === 1){ x.save(); x.translate(a.x,a.y); x.rotate(i*1.7);
      x.fillStyle = '#10181f'; x.beginPath(); x.moveTo(-6*s,-3*s); x.quadraticCurveTo(0,-7*s,7*s,-2*s); x.lineTo(4*s,5*s); x.quadraticCurveTo(-2*s,4*s,-6*s,-3*s); x.fill();
      x.strokeStyle = '#6fd0c4'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-3*s,-3*s); x.quadraticCurveTo(1*s,-5*s,5*s,-1.5*s); x.stroke(); x.restore(); }
    else { x.fillStyle = '#e6d3a3'; x.strokeStyle = '#4a3418'; x.lineWidth = 1;
      for (let k=0;k<3;k++){ x.beginPath(); x.ellipse(a.x+(k-1)*4*s, a.y+(k%2)*3*s-1, 3*s, 2*s, k, 0, 6.283); x.fill(); x.stroke(); } }
  }
  // Gänge: organische Röhren (Kreise je Feld + Verbindungen), heller Rand, dunkle Kontur, Innenraum
  const free = (xx,y) => inNest(xx,y) && t[nIdx(xx,y)] === 0;
  const rad = i => ts*(.44+.12*((Math.sin(i*12.9898)*43758.5453)%1+1)%1);
  const tube = (e,col) => { x.fillStyle = col; x.strokeStyle = col; x.lineCap = 'round';
    x.beginPath(); for (let i=0;i<t.length;i++) if (t[i] === 0){ const a = tileC(L,i), r = rad(i)+e; x.moveTo(a.x+r,a.y); x.arc(a.x,a.y,r,0,6.283); } x.fill();
    for (let i=0;i<t.length;i++) if (t[i] === 0){ const xx = i%NW, y = (i/NW)|0, a = tileC(L,i);
      for (const [dx,dy] of [[1,0],[0,1]]) if (free(xx+dx,y+dy)){ const j = nIdx(xx+dx,y+dy), b = tileC(L,j);
        x.lineWidth = (Math.min(rad(i),rad(j))*1.85+e*2); x.beginPath(); x.moveTo(a.x,a.y); x.lineTo(b.x,b.y); x.stroke(); } }
    const top = tileC(L,nIdx(cx,0)); x.lineWidth = rad(nIdx(cx,0))*1.8+e*2; x.beginPath(); x.moveTo(top.x,top.y); x.lineTo(top.x,oy-2); x.stroke(); };
  tube(3.5,'#a7835c'); tube(1.4,'#120b06'); tube(0,'#2c1d13');
  x.save(); x.translate(0,-1.6); tube(-1.6,'#21160e'); x.restore();   // Boden bleibt heller: Innenraum nach oben versetzt
  const sh = x.createLinearGradient(0,oy,0,oy+H); sh.addColorStop(0,'rgba(0,0,0,0)'); sh.addColorStop(1,'rgba(0,0,0,.35)');
  x.fillStyle = sh; x.fillRect(ox,oy,W,H);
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
  const L = nestLayout(), {ts, ox, oy, W, H, sky} = L, tt = performance.now()/1000;
  renderUnderBg(c,S);
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.drawImage(underBg,0,0,VW,VH);
  // markierte Erde
  for (let i=0;i<N.mk.length;i++) if (N.mk[i]){
    const a = tileC(L,i), ok = reachable(c,i);
    ctx.fillStyle = ok ? 'rgba(255,196,80,.28)' : 'rgba(255,196,80,.12)'; ctx.fillRect(a.x-ts/2+1, a.y-ts/2+1, ts-2, ts-2);
    ctx.strokeStyle = ok ? 'rgba(255,210,110,.75)' : 'rgba(255,210,110,.35)'; ctx.lineWidth = 1.2; ctx.beginPath();
    ctx.moveTo(a.x-ts*.3, a.y+ts*.3); ctx.lineTo(a.x+ts*.3, a.y-ts*.3); ctx.stroke();
  }
  if (N.cur >= 0){   // Grabstelle: das Loch wächst sichtbar in die Erde
    const a = tileC(L,N.cur), p = Math.min(1, N.cp/TILE_WORK[N.t[N.cur]]);
    const xi0 = N.cur%NW, yi0 = (N.cur/NW)|0, nb0 = [[-1,0],[1,0],[0,-1],[0,1]].find(([dx,dy]) => tileFree(c,xi0+dx,yi0+dy)) || [0,-1];
    const hx = a.x+nb0[0]*ts*.5*(1-p), hy = a.y+nb0[1]*ts*.5*(1-p), hr = ts*(.2+.32*p);
    ctx.fillStyle = '#a7835c'; ctx.beginPath(); ctx.arc(hx,hy,hr+3,0,6.283); ctx.fill();
    ctx.fillStyle = '#120b06'; ctx.beginPath(); ctx.arc(hx,hy,hr+1.3,0,6.283); ctx.fill();
    ctx.fillStyle = '#2c1d13'; ctx.beginPath(); ctx.arc(hx,hy,hr,0,6.283); ctx.fill();
    const xi = N.cur%NW, yi = (N.cur/NW)|0;
    const nb = [[-1,0],[1,0],[0,-1],[0,1]].find(([dx,dy]) => tileFree(c,xi+dx,yi+dy)) || [0,-1];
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
  // Würmer ziehen langsam durch die Erde
  if (!worms){ worms = []; for (let k=0;k<3;k++){ const s = []; const x0 = 2+rnd()*(NW-4), y0 = 6+rnd()*(NH-8); for (let q=0;q<10;q++) s.push({x:x0, y:y0}); worms.push({s, a:rnd()*6.28, v:.25+rnd()*.2}); } }
  for (const w of worms){
    const h = w.s[0];
    if (run){ w.a += (Math.sin(tt*.7+w.v*9)*.6)*dts*2; h.x += Math.cos(w.a)*w.v*dts*2; h.y += Math.sin(w.a)*w.v*dts*2;
      if (h.x < 1 || h.x > NW-1 || h.y < 3 || h.y > NH-1){ w.a += Math.PI; h.x = Math.max(1,Math.min(NW-1,h.x)); h.y = Math.max(3,Math.min(NH-1,h.y)); }
      for (let q=1;q<w.s.length;q++){ const p = w.s[q-1], s2 = w.s[q], d = Math.hypot(p.x-s2.x,p.y-s2.y), L0 = .16; if (d > L0){ s2.x = p.x+(s2.x-p.x)*L0/d; s2.y = p.y+(s2.y-p.y)*L0/d; } } }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [lw,col] of [[ts*.34,'#3a1d1a'],[ts*.24,'#d98a86']]){ ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); w.s.forEach((p,q) => q ? ctx.lineTo(ox+p.x*ts, oy+p.y*ts) : ctx.moveTo(ox+p.x*ts, oy+p.y*ts)); ctx.stroke(); }
    ctx.fillStyle = '#c06f6a'; const b2 = w.s[3]; ctx.beginPath(); ctx.arc(ox+b2.x*ts, oy+b2.y*ts, ts*.15, 0, 6.283); ctx.fill();
  }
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
  {t:'Deine Königin hat sich eingegraben. Ziehe mit dem Finger über die Erde, um Gänge zu markieren – deine Arbeiterinnen graben sie aus.', done:c => c.nest.dug >= 6},
  {t:'Gut! Tippe jetzt auf einen freien Gang und baue dort eine Futterkammer (3 × 2 Felder, kostet Futter und Erde).', done:c => c.chambers.some(ch => ch && ch.type === 'store')},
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
  const rr = Math.min(rx,ry)*.7;
  ctx.fillStyle = 'rgba(176,138,96,.75)'; ctx.beginPath(); ctx.roundRect(p.x-rx-2,p.y-ry-2,rx*2+4,ry*2+4,rr+2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(p.x-rx,p.y-ry,rx*2,ry*2,rr); ctx.clip();
  ctx.fillStyle = '#3c2b1d'; ctx.fillRect(p.x-rx,p.y-ry,rx*2,ry*2);
  ctx.fillStyle = '#150e09'; ctx.fillRect(p.x-rx,p.y-ry,rx*2*prog,ry*2);
  const fl = ctx.createLinearGradient(0,p.y,0,p.y+ry); fl.addColorStop(0,'rgba(0,0,0,0)'); fl.addColorStop(1,'rgba(120,90,60,.35)');
  ctx.fillStyle = fl; ctx.fillRect(p.x-rx,p.y,rx*2*prog,ry);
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
  if (L.ts < 15 && ch.done && !ch.upg) return;
  ctx.font = '700 '+(L.ts < 18 ? 10 : 11.5)+'px "Fredoka", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,12,6,.85)'; ctx.strokeText(label, p.x, p.y+ry-2);
  ctx.fillStyle = ch.done ? '#f3e7d3' : '#efa63c'; ctx.fillText(label, p.x, p.y+ry-2);
}
function underTap(sx,sy){
  const c = G.colonies[0], p = nestPick(sx,sy); if (!p) return;
  const r = roomAt(c,p.x,p.y);
  if (r >= 0){ openChamber(r); return; }
  const v = c.nest.t[nIdx(p.x,p.y)];
  if (v === 0){ uTile = p; openChamber(-1); return; }
  if (v === 3) toast('Stein lässt sich nicht graben.');
}

// ---------- HUD ----------
function star(x,y,r){ ctx.beginPath(); for (let k=0;k<10;k++){ const a = -Math.PI/2+k*Math.PI/5, rr = k%2 ? r*.45 : r; ctx.lineTo(x+Math.cos(a)*rr, y+Math.sin(a)*rr); } ctx.closePath(); ctx.fill(); }

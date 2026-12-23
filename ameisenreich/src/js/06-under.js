// ---------- Bau-Ansicht: Ameisenfarm-Kasten mit Erde, Gängen und Kammern ----------
let underBg = null, underKey = '', underAnts = [], carriers = [], worms = null, distCache = {};
const ncam = {ts:30, x:NW/2, y:4};   // Nahansicht im Revier-Spiel: Blockgröße in Pixeln und Mittelpunkt in Blöcken
const nestFit = () => Math.max(8, Math.floor(Math.min((VW-20)/(NW+1.4), (VH-20)/(NH+3.6))));
function nestLayout(){
  if (G && !G.demo && G.colonies[0].rev){
    const lo = nestFit(), ts = ncam.ts = Math.round(Math.max(lo, Math.min(64, ncam.ts))), fr = Math.max(7, Math.min(16, Math.round(ts*.6))), sky = Math.round(ts*2.2), W = NW*ts, H = NH*ts;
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
  // Rückwand abgebauter Flächen
  gr = x.createLinearGradient(0,oy,0,oy+H); gr.addColorStop(0,'#3a2717'); gr.addColorStop(1,'#1c120b');
  x.fillStyle = gr; x.fillRect(ox,oy,W,H);
  for (let k=0;k<NW*NH*.8;k++){ x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.arc(ox+R()*W, oy+R()*H, .6+R()*1.6, 0, 6.283); x.fill(); }
  const solid = (xx,y) => inNest(xx,y) && t[nIdx(xx,y)] !== 0;
  // Schatten der Blöcke auf die Rückwand (oben und seitlich)
  for (let i=0;i<t.length;i++) if (t[i] === 0){ const xx = i%NW, y = (i/NW)|0, px = ox+xx*ts, py = oy+y*ts;
    if (solid(xx,y-1) || y === 0 && xx !== cx){ const g2 = x.createLinearGradient(0,py,0,py+ts*.5); g2.addColorStop(0,'rgba(0,0,0,.55)'); g2.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle = g2; x.fillRect(px,py,ts,ts*.5); }
    if (solid(xx-1,y)){ const g2 = x.createLinearGradient(px,0,px+ts*.35,0); g2.addColorStop(0,'rgba(0,0,0,.4)'); g2.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle = g2; x.fillRect(px,py,ts*.35,ts); }
    if (!solid(xx,y+1) && y < NH-1) continue;
    x.fillStyle = 'rgba(150,112,76,.35)'; x.fillRect(px, py+ts*.84, ts, ts*.16);   // festgetretener Boden
  }
  // Blöcke: Farbe je Art und Tiefe, abgerundete Kanten, Lichtkante oben, Schatten unten, Krümel
  const COL = {1:[150,108,70], 2:[176,98,58], 3:[138,134,126], 4:[150,108,70], 5:[112,80,52]};
  const gap = Math.max(1, ts*.06), rr = ts*.2;
  for (let i=0;i<t.length;i++){ const v = t[i]; if (!v) continue;
    const xx = i%NW, y = (i/NW)|0, px = ox+xx*ts+gap/2, py = oy+y*ts+gap/2, s2 = ts-gap, Rb = mulberry32(i*13+v), d = y/NH;
    const j = (Rb()-.5)*16, k = v === 3 ? 1 : 1-d*.32, base = COL[v].map(cc => Math.max(0, Math.min(255, (cc+j)*k|0)));
    const cs = (f) => 'rgb('+base.map(cc => Math.max(0,Math.min(255,cc*f|0))).join(',')+')';
    x.fillStyle = cs(.55); x.beginPath(); x.roundRect(px, py+1, s2, s2, rr); x.fill();   // Kontur/Schatten
    const bg = x.createLinearGradient(0,py,0,py+s2); bg.addColorStop(0, cs(1.12)); bg.addColorStop(1, cs(.86));
    x.fillStyle = bg; x.beginPath(); x.roundRect(px, py, s2, s2-1, rr); x.fill();
    x.fillStyle = 'rgba(255,240,210,'+(v === 3 ? .28 : .2)+')'; x.beginPath(); x.roundRect(px+s2*.12, py+s2*.07, s2*.76, s2*.13, s2*.07); x.fill();
    if (v === 3){ x.strokeStyle = 'rgba(40,38,34,.55)'; x.lineWidth = 1; x.beginPath(); x.moveTo(px+s2*.2, py+s2*(.3+Rb()*.4)); x.lineTo(px+s2*.5, py+s2*(.4+Rb()*.3)); x.lineTo(px+s2*.75, py+s2*(.55+Rb()*.3)); x.stroke(); }
    else if (v === 2){ x.strokeStyle = 'rgba(120,52,24,.45)'; x.lineWidth = 1.2; for (let q=0;q<2;q++){ const yy = py+s2*(.42+q*.25); x.beginPath(); x.moveTo(px+s2*.1, yy); x.quadraticCurveTo(px+s2*.5, yy+(Rb()-.5)*4, px+s2*.9, yy); x.stroke(); } }
    else { for (let q=0;q<(v === 5 ? 5 : 3);q++){ x.fillStyle = Rb() < .5 ? 'rgba(60,38,20,.45)' : 'rgba(230,200,160,.3)'; x.beginPath(); x.arc(px+s2*(.18+Rb()*.64), py+s2*(.3+Rb()*.55), (v === 5 ? 1.4 : 1)+Rb()*1.2, 0, 6.283); x.fill(); } }
  }
  // Wurzeln laufen über die Blöcke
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
  const L = nestLayout(), {ts, ox, oy, W, H, sky} = L, tt = performance.now()/1000;
  renderUnderBg(c,S);
  ctx.setTransform(DPR,0,0,DPR,0,0);
  if (c.rev){ ctx.fillStyle = '#17100b'; ctx.fillRect(0,0,VW,VH); ctx.drawImage(underBg, ox-L.fr-12, oy-sky-L.fr-12, W+2*L.fr+24, H+sky+2*L.fr+24); return revRender(c,L,tt); }
  ctx.drawImage(underBg,0,0,VW,VH);
  // markierte Erde
  for (let i=0;i<N.mk.length;i++) if (N.mk[i]){
    const a = tileC(L,i), ok = reachable(c,i);
    ctx.fillStyle = ok ? 'rgba(255,196,80,.22)' : 'rgba(255,196,80,.1)'; ctx.fillRect(a.x-ts/2+2, a.y-ts/2+2, ts-4, ts-4);
    ctx.setLineDash([4,3]); ctx.lineDashOffset = -tt*8; ctx.strokeStyle = ok ? '#ffc44d' : 'rgba(255,196,77,.45)'; ctx.lineWidth = 2;
    ctx.strokeRect(a.x-ts/2+2, a.y-ts/2+2, ts-4, ts-4); ctx.setLineDash([]);
  }
  if (N.cur >= 0){   // Grabstelle: der Block wird von der offenen Seite her abgetragen
    const a = tileC(L,N.cur), p = Math.min(1, N.cp/TILE_WORK[N.t[N.cur]]);
    const xi0 = N.cur%NW, yi0 = (N.cur/NW)|0, nb0 = [[-1,0],[1,0],[0,-1],[0,1]].find(([dx,dy]) => tileFree(c,xi0+dx,yi0+dy)) || [0,-1];
    const bx = a.x-ts/2, by = a.y-ts/2, e = ts*p;
    ctx.fillStyle = '#24170e';
    if (nb0[0] < 0) ctx.fillRect(bx, by, e, ts); else if (nb0[0] > 0) ctx.fillRect(bx+ts-e, by, e, ts); else if (nb0[1] < 0) ctx.fillRect(bx, by, ts, e); else ctx.fillRect(bx, by+ts-e, ts, e);
    ctx.strokeStyle = 'rgba(20,12,6,.7)'; ctx.lineWidth = 1.2; ctx.beginPath();
    ctx.moveTo(bx+ts*.2, by+ts*.3); ctx.lineTo(bx+ts*.45, by+ts*.5); ctx.lineTo(bx+ts*.4, by+ts*.8); ctx.moveTo(bx+ts*.45, by+ts*.5); ctx.lineTo(bx+ts*.8, by+ts*.4); ctx.stroke();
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
  const rr = Math.min(rx,ry)*.3;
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

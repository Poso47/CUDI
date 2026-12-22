let underBg = null, underKey = '', underAnts = [];
function underLayout(){
  const top = Math.max(64, VH*.14);
  const rx = Math.max(32, Math.min(78, VW*.085, VH*.075)), ry = rx*.58;
  const span = VW/2 - rx - 14, y0 = top + ry + 22, y1 = VH - ry - 30;
  const pos = SLOTS.map(s => ({x:VW/2 + s.x*span, y:y0 + (s.y-.2)/.72*(y1-y0)}));
  return {top, rx, ry, pos, ent:{x:VW/2, y:top}};
}
function renderUnderBg(S){
  const B = BIOMES[G.biome] || BIOMES.forest, key = VW+'x'+VH+'x'+DPR+'x'+S.i+'x'+!!IMG.ground_summer+G.biome;
  if (key === underKey) return;
  underKey = key;
  const c = document.createElement('canvas'); c.width = Math.round(VW*DPR); c.height = Math.round(VH*DPR);
  const x = c.getContext('2d'); x.scale(DPR,DPR);
  const R = mulberry32(7), L = underLayout();
  const sky = [['#55704a','#2e3b27'],['#6c7a3f','#38401f'],['#7a5a32','#3d2d1a'],['#9aa6b2','#56606b']][S.i];
  let gr = x.createLinearGradient(0,0,0,L.top); gr.addColorStop(0,sky[1]); gr.addColorStop(1,sky[0]);
  x.fillStyle = gr; x.fillRect(0,0,VW,L.top);
  gr = x.createLinearGradient(0,L.top,0,VH); gr.addColorStop(0,'#4d3826'); gr.addColorStop(.5,'#33251a'); gr.addColorStop(1,'#1a110b');
  x.fillStyle = gr; x.fillRect(0,L.top,VW,VH-L.top);
  const soil = IMG.ground_summer, surf = B.tex ? IMG[B.tex] : IMG[['ground_spring','ground_summer','ground_autumn','ground_summer'][S.i]];
  if (soil){ // Erdreich aus Fototextur, mit der Tiefe dunkler
    const p = x.createPattern(soil,'repeat'); p.setTransform(new DOMMatrix().scale(.7));
    x.globalCompositeOperation = 'overlay'; x.globalAlpha = .85; x.fillStyle = p; x.fillRect(0,L.top,VW,VH-L.top);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    const dg = x.createLinearGradient(0,L.top,0,VH); dg.addColorStop(0,'rgba(0,0,0,0)'); dg.addColorStop(1,'rgba(0,0,0,.45)');
    x.fillStyle = dg; x.fillRect(0,L.top,VW,VH-L.top);
  }
  if (surf){ // Oberfläche: schmaler Streifen Boden von oben gesehen, perspektivisch gestaucht
    const p = x.createPattern(surf,'repeat'); p.setTransform(new DOMMatrix().scale(.5,.18));
    x.fillStyle = p; x.fillRect(0,L.top*.45,VW,L.top*.55);
    const hz = x.createLinearGradient(0,0,0,L.top); hz.addColorStop(0,'rgba(0,0,0,0)'); hz.addColorStop(.42,'rgba(0,0,0,0)'); hz.addColorStop(.5,'rgba(0,0,0,.15)'); hz.addColorStop(1,'rgba(0,0,0,.35)');
    x.fillStyle = hz; x.fillRect(0,0,VW,L.top);
  }
  x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0,L.top-1,VW,3);
  x.fillStyle = '#5a4230'; x.beginPath(); x.ellipse(VW/2, L.top+2, 90, 24, 0, Math.PI, 0); x.fill();
  x.lineWidth = 1;
  for (let k=0;k<7;k++){
    const yy = L.top + (k+1)*(VH-L.top)/8;
    x.strokeStyle = 'rgba(0,0,0,.18)'; x.beginPath();
    for (let px=0; px<=VW; px+=20) x.lineTo(px, yy + Math.sin(px*.012+k*1.7)*8 + (R()-.5)*3);
    x.stroke();
  }
  for (let i=0;i<VW*VH/700;i++){
    const py = L.top + R()*(VH-L.top);
    x.fillStyle = R()<.5 ? 'rgba(110,92,72,.5)' : 'rgba(20,14,9,.35)';
    const s = .8+R()*R()*5; x.beginPath(); x.ellipse(R()*VW, py, s, s*.7, R()*3, 0, 6.283); x.fill();
  }
  x.strokeStyle = 'rgba(92,64,38,.55)'; x.lineCap = 'round';
  for (let i=0;i<6;i++){
    let px = R()*VW, py = L.top; x.lineWidth = 2+R()*3;
    for (let k=0;k<6;k++){
      x.beginPath(); x.moveTo(px,py);
      px += (R()-.5)*60; py += 20+R()*45; x.lineTo(px,py); x.stroke(); x.lineWidth *= .8;
    }
  }
  if (S.i === 3){ x.fillStyle = '#e9eef3'; x.fillRect(0, L.top-5, VW, 6); }
  x.strokeStyle = S.i === 3 ? '#cfd8df' : S.i === 2 ? '#8a7a3a' : '#5d7d35'; x.lineWidth = 1.5;
  x.beginPath();
  for (let px=0; px<VW; px+=3+R()*4){ x.moveTo(px, L.top); x.lineTo(px+(R()-.5)*5, L.top-4-R()*10); }
  x.stroke();
  underBg = c;
}
function cubicPt(a,b,t){
  const c1y = a.y+(b.y-a.y)*.6, c2y = b.y-(b.y-a.y)*.6, u = 1-t;
  return {x:u*u*u*a.x + 3*u*u*t*a.x + 3*u*t*t*b.x + t*t*t*b.x, y:u*u*u*a.y + 3*u*u*t*c1y + 3*u*t*t*c2y + t*t*t*b.y};
}
function curve(a,b){ ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.bezierCurveTo(a.x, a.y+(b.y-a.y)*.6, b.x, b.y-(b.y-a.y)*.6, b.x, b.y); }
function tunnel(a,b,w){
  curve(a,b);
  ctx.strokeStyle = 'rgba(150,115,80,.55)'; ctx.lineWidth = w+5; ctx.stroke();
  ctx.strokeStyle = '#1a1009'; ctx.lineWidth = w; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = w*.45; ctx.stroke();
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
  const g = G, c = g.colonies[0], S = season(), L = underLayout();
  renderUnderBg(S);
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.drawImage(underBg,0,0,VW,VH);
  const tw = Math.max(9, L.rx*.26);
  ctx.lineCap = 'round';
  const edges = [{a:{x:L.ent.x, y:L.ent.y-6}, b:L.pos[0]}];
  SLOTS.forEach((s,i) => { if (i && c.chambers[i]) edges.push({a:L.pos[s.p], b:L.pos[i]}); });
  for (const e of edges) tunnel(e.a, e.b, tw);
  const tt = performance.now()/1000;
  const ghost = c.digSlot >= 0 ? 'rgba(239,166,60,.35)' : 'rgba(239,166,60,.8)';
  SLOTS.forEach((s,i) => {
    if (!slotOpen(c,i)) return;
    const p = L.pos[i];
    ctx.setLineDash([5,6]); ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(239,166,60,.3)'; curve(L.pos[s.p], p); ctx.stroke();
    ctx.strokeStyle = ghost; ctx.beginPath(); ctx.ellipse(p.x,p.y,L.rx,L.ry,0,0,6.283); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = ghost; ctx.font = '700 26px "Fredoka", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('+', p.x, p.y);
  });
  c.chambers.forEach((ch,i) => { if (ch) drawChamber(L, L.pos[i], ch, c, i, tt); });
  if (c.digSlot >= 0 && c.n.digger){   // Gräberinnen an der Baustelle, mit fliegender Erde
    const p = L.pos[c.digSlot], dn = Math.min(5, c.n.digger);
    for (let k=0;k<dn;k++){ const a = k/dn*6.283+tt*.4, wob = Math.sin(tt*9+k*2)*1.5;
      const x = p.x+Math.cos(a)*L.rx*.8, y = p.y+Math.sin(a)*L.ry*.8;
      underAnt(x+wob, y, a+Math.PI, 1.5, c.color, c.spKey, 'digger');
      ctx.fillStyle = 'rgba(120,88,56,.8)'; for (let q=0;q<2;q++){ const t2 = (tt*2+k*.37+q*.5)%1; ctx.beginPath(); ctx.arc(x+Math.cos(a)*10*t2, y-14*t2*(1-t2)*4, 1.6, 0, 6.283); ctx.fill(); } }
  }
  const want = Math.min(40, Math.ceil(c.ants.length/3));
  while (underAnts.length < want) underAnts.push({e:0, t:rnd(), d:rnd()<.5?1:-1, v:.15+rnd()*.25});
  underAnts.length = want;
  for (const u of underAnts){
    if (u.e >= edges.length) u.e = (rnd()*edges.length)|0;
    if (speed > 0 && !modal) u.t += u.d*u.v*speed/60;
    if (u.t > 1 || u.t < 0){ u.e = (rnd()*edges.length)|0; u.d = rnd()<.5?1:-1; u.t = u.d > 0 ? 0 : 1; }
    const e = edges[u.e], p = cubicPt(e.a,e.b,u.t), p2 = cubicPt(e.a,e.b,Math.min(1,Math.max(0,u.t+u.d*.02)));
    underAnt(p.x, p.y, Math.atan2(p2.y-p.y, p2.x-p.x), 1.3, c.color, c.spKey);
  }
  const fmt = v => v.toFixed(2).replace('.',',');
  const lines = [
    ['Volk', c.ants.length+' / '+capOf(c)],
    ['Lager', Math.floor(c.food)+' / '+storeCap(c)],
    ['Ammen · Gräberinnen · Honigtöpfe', c.n.nurse+' · '+c.n.digger+' · '+c.n.honey],
    ['Pilzgärten', chCount(c,'fungus') ? '+'+fmt(chCount(c,'fungus')*.35*M(c,'fungus'))+' /s' : 'keine'],
    ['Graben', c.digSlot >= 0 ? CHAMBERS[c.chambers[c.digSlot].type].n+(c.chambers[c.digSlot].upg ? ' → St. '+(chLvl(c.chambers[c.digSlot])+1) : '')+' '+Math.floor(c.chambers[c.digSlot].prog/(c.chambers[c.digSlot].upg ? upgWork(c.chambers[c.digSlot]) : CHAMBERS[c.chambers[c.digSlot].type].work)*100)+' %' : 'frei'],
  ];
  if (S.winter) lines.push(['Winterbedarf', '−'+fmt(c.ants.length*.015*M(c,'winter'))+' /s']);
  if (VW < 700) return;
  const pw = 290, ph = 14+lines.length*19, px = VW-pw-10, py = 10;
  ctx.fillStyle = 'rgba(30,22,15,.9)'; ctx.strokeStyle = '#4b3a28'; ctx.lineWidth = 1;
  ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(px,py,pw,ph,10); else ctx.rect(px,py,pw,ph); ctx.fill(); ctx.stroke();
  ctx.textBaseline = 'middle';
  lines.forEach((l,k) => {
    ctx.font = '500 13px "Fredoka", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#b5a187';
    ctx.fillText(l[0], px+10, py+16+k*19);
    ctx.font = '700 13px "Fredoka", system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = '#f3e7d3';
    ctx.fillText(l[1], px+pw-10, py+16+k*19);
  });
}
function drawChamber(L,p,ch,c,i,tt){
  const {rx,ry} = L, def = CHAMBERS[ch.type];
  const prog = ch.done ? 1 : Math.min(1, ch.prog/def.work);
  ctx.fillStyle = 'rgba(150,115,80,.6)'; ctx.beginPath(); ctx.ellipse(p.x,p.y,rx+4,ry+4,0,0,6.283); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.ellipse(p.x,p.y,rx,ry,0,0,6.283); ctx.clip();
  ctx.fillStyle = '#3c2b1d'; ctx.fillRect(p.x-rx,p.y-ry,rx*2,ry*2);
  ctx.fillStyle = '#150e09'; ctx.fillRect(p.x-rx,p.y-ry,rx*2*prog,ry*2);
  const fl = ctx.createLinearGradient(0,p.y,0,p.y+ry); fl.addColorStop(0,'rgba(0,0,0,0)'); fl.addColorStop(1,'rgba(120,90,60,.35)');
  ctx.fillStyle = fl; ctx.fillRect(p.x-rx,p.y,rx*2*prog,ry);
  if (ch.done){
    const R = mulberry32(i*31+7), s = rx/60;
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
  const lv = chLvl(ch), label = !ch.done ? def.n+' · '+Math.floor(prog*100)+' %' : ch.upg ? def.n+' → St. '+(lv+1)+' · '+Math.floor(Math.min(1,ch.prog/upgWork(ch))*100)+' %' : def.n;
  if (ch.done){   // Stufen-Sterne über der Kammer
    const n = lv, w = 11, x0 = p.x-(n-1)*w/2;
    for (let k=0;k<n;k++){ const sx = x0+k*w, sy = p.y-ry-9; ctx.fillStyle = '#2a1a0a'; star(sx,sy+1.2,5.6); ctx.fillStyle = lv >= 5 ? '#ffe27a' : lv >= 3 ? '#f2b84b' : '#d9a24a'; star(sx,sy,5); }
  }
  ctx.font = '700 12.5px "Fredoka", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillText(label, p.x+1, p.y+ry+7);
  ctx.fillStyle = ch.done ? '#f3e7d3' : '#efa63c'; ctx.fillText(label, p.x, p.y+ry+6);
}
function underTap(sx,sy){
  const L = underLayout(), c = G.colonies[0];
  for (let i=0;i<SLOTS.length;i++){
    const p = L.pos[i], dx = (sx-p.x)/L.rx, dy = (sy-p.y)/L.ry;
    if (dx*dx+dy*dy <= 1.3 && (c.chambers[i] || slotOpen(c,i))){ openChamber(i); return; }
  }
}

// ---------- HUD ----------
function star(x,y,r){ ctx.beginPath(); for (let k=0;k<10;k++){ const a = -Math.PI/2+k*Math.PI/5, rr = k%2 ? r*.45 : r; ctx.lineTo(x+Math.cos(a)*rr, y+Math.sin(a)*rr); } ctx.closePath(); ctx.fill(); }

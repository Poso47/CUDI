// ---------- Sichtbare Zeichen der Angriffsarten: Man sieht immer, was gleich passiert ----------
const faImBild = (x,y) => x > cam.x-60 && y > cam.y-60 && x < cam.x+VW/cam.z+60 && y < cam.y+VH/cam.z+60;
FNB.my = 230;   // Ursprung der Nestzeichnungen von oben, in Bildpunkten von 460
function fnbTeil(k){ const T = FNB.teil = FNB.teil || {}; return T[k] || (T[k] = FNZ[k]()); }
function faKugelBild(){ const T = FNB.teil = FNB.teil || {}; if (T.kugel) return T.kugel; const [c,x] = mkCv(200,200); x.translate(100,100); FNZ.kugel(x,mulberry32(5),0,-8,74); return T.kugel = c; }
function faHugelBild(){ const T = FNB.teil = FNB.teil || {}; if (T.grab) return T.grab; const [c,x] = mkCv(220,140), R = mulberry32(17), W = fnbWelt(), e = W.e[0]; x.translate(110,96); x.lineJoin = x.lineCap = 'round';
  x.fillStyle = 'rgba(14,20,6,.25)'; x.beginPath(); x.ellipse(14,8,86,24,0,0,6.283); x.fill();
  x.beginPath(); x.moveTo(-78,8); x.bezierCurveTo(-66,-20,-46,-46,-14,-52); x.bezierCurveTo(16,-60,50,-34,60,-14); x.bezierCurveTo(68,-4,74,0,80,9); x.bezierCurveTo(40,24,-44,26,-78,8); x.closePath(); x.fillStyle = e; x.fill(); x.strokeStyle = '#1c120c'; x.lineWidth = 5; x.stroke(); x.save(); x.clip(); x.fillStyle = 'rgba(30,14,4,.28)'; x.beginPath(); x.ellipse(30,6,64,30,-.3,0,6.283); x.fill(); x.restore();
  for (let i=0;i<17;i++){ const a = R()*2-1, y = 12-R()*40*(1-Math.abs(a)); x.fillStyle = wLerp(e,i%3 ? '#1c0c04' : '#ffe0a0',.28); x.strokeStyle = '#1c120c'; x.lineWidth = 2.6; x.beginPath(); x.ellipse(a*74,y,4+R()*6,3+R()*4,R()*3,0,6.283); x.fill(); x.stroke(); } T.grab = c; return c; }
function faBoden(tt){   // unter den Tieren: Gefallene, Gräber, Schatten der Libelle, Hitze des Bombardierkäfers
  if (!faAn()) return; const g = G, c = faVolk();
  for (const f of g.tote || []) if (g.t-f.t > 7 && faImBild(f.x,f.y)){ ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(f.a); ctx.scale(.16,.16); ctx.globalAlpha = Math.min(1,(60-g.t+f.t)/6); FNZ.tote(ctx,0,0,0,1,'#5a3020'); ctx.restore(); }
  for (const q of g.graeb || []) if (faImBild(q.x,q.y)){ const b = faHugelBild(), k = 1-(q.t-g.t)/55, w = 30+12*k, z = k > .8 ? Math.sin(tt*34)*1.2 : Math.sin(tt*2.2+q.x)*.3; ctx.drawImage(b,q.x-w/2+z,q.y-w*.45,w,w*.636); }
  for (const b of g.bugs) if (b.hp > 0){ if (b.sturz){ const a = b.sturz, k = 1-Math.max(0,b.sT)/1.2; ctx.fillStyle = `rgba(12,10,20,${.18+.34*k})`; ctx.beginPath(); ctx.ellipse(a.x+2,a.y+2,7+13*k,3+5*k,b.a,0,6.283); ctx.fill(); }
    else if (b.lade > 0){ const k = 1-b.lade/.75; ctx.fillStyle = `rgba(255,140,40,${.12+.24*k})`; ctx.beginPath(); ctx.ellipse(b.lx,b.ly,26*(.5+.5*k),17*(.5+.5*k),0,0,6.283); ctx.fill(); } }
  if (c.rev.kugel && faImBild(c.x,c.y)){ const K = c.rev.kugel, w = 40+K.hp*.25, r = K.n ? Math.sin(tt*(K.ruf ? 26 : 12))*1.4 : 0; ctx.drawImage(faKugelBild(),c.x-w/2+r,c.y-w*.62,w,w); bar(c.x,c.y-w*.62-5,34,K.hp/K.m,'#d8a24a'); }
}
function faVorne(b,tt){   // was ein Tier vor sich her schiebt oder am Leib trägt
  if (b.kug && b.k === 'mist'){ const w = b.r*2.6, x = b.x+Math.cos(b.a)*b.r*2.1, y = b.y+Math.sin(b.a)*b.r*2.1; ctx.save(); ctx.translate(x,y); ctx.rotate(b.ph*.22); ctx.drawImage(faKugelBild(),-w/2,-w/2,w,w); ctx.restore(); } }
function faWolkeMal(x,y,k,r,n){ ctx.save(); for (let i=0;i<9;i++){ const a = i*2.39+n, d = r*(.25+.75*Math.sqrt(i/9))*(.5+.5*Math.min(1,k*3)), s = r*(.3+.13*(i%3))*(1+k*.5); ctx.globalAlpha = Math.max(0,1-k)*.62; ctx.fillStyle = ['#ffd9a0','#f2a65a','#e8e0d0'][i%3]; ctx.beginPath(); ctx.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d*.7-k*r*.7,s,s*.82,a,0,6.283); ctx.fill(); } ctx.restore(); }
function faToene(x,y,tt,r){ for (let i=0;i<3;i++){ const k = (tt*.8+i/3)%1; ctx.strokeStyle = `rgba(255,236,150,${.6*(1-k)})`; ctx.lineWidth = 2.2*(1-k)+.5; for (const s of [-1,1]){ ctx.beginPath(); ctx.arc(x,y,r*(.35+k),s > 0 ? -.75 : 2.3,s > 0 ? .55 : 4); ctx.stroke(); } } }
function faOben(tt){   // über den Tieren
  if (!faAn()) return; const g = G;
  for (const q of g.wolk || []) if (faImBild(q.x,q.y)) faWolkeMal(q.x,q.y,Math.min(1,(g.t-q.t)/1.6),24,q.x);
  for (const b of g.bugs) if (b.hp > 0 && !(b.raus > g.t) && faImBild(b.x,b.y) && seen(b.x,b.y)){
    if (b.singt && !b.geht) faToene(b.x,b.y-6,tt,52);
    if (b.lade > 0){ const k = 1-b.lade/.75, x = b.x-Math.cos(b.a)*b.r*1.5, y = b.y-Math.sin(b.a)*b.r*1.5; ctx.fillStyle = `rgba(255,${190-70*k|0},60,${.35+.5*k})`; ctx.beginPath(); ctx.arc(x,y,2+4.5*k,0,6.283); ctx.fill(); }
    if (b.hol > 0){ const k = 1-b.hol/.45; ctx.strokeStyle = `rgba(255,240,210,${.75*k})`; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(b.x,b.y,b.r+16,b.a-1.1,b.a-1.1+2.2*k); ctx.stroke(); }
    if (b.k === 'mantis' && !b.wave && b.n && !b.tg && !(b.auf > g.t) && (tt*.4+b.x)%1 < .13){ const x = b.x+Math.cos(b.a)*15, y = b.y+Math.sin(b.a)*15; ctx.fillStyle = 'rgba(255,255,220,.95)'; for (const s of [-1,1]){ ctx.beginPath(); ctx.arc(x-Math.sin(b.a)*2.6*s,y+Math.cos(b.a)*2.6*s,1.3,0,6.283); ctx.fill(); } }
    if (b.beute && b.beute.sp){ ctx.save(); ctx.translate(b.x+Math.cos(b.a)*3,b.y+6); ctx.rotate(b.a+1.2); ctx.scale(.17,.17); FNZ.tote(ctx,0,0,0,1,'#7a3a20'); ctx.restore(); }
    if (b.liegt > g.t && !b.mark || b.tarn && b.k === 'raub' && Math.hypot(b.x-g.colonies[0].x,b.y-g.colonies[0].y) < 170) faFinger(b.x,b.y-b.r-9,tt,8); } }
function faFinger(x,y,tt,r){   // dezenter Hinweis: Hier hilft Antippen
  const k = (tt*1.1)%1, y1 = y+Math.sin(tt*5)*2; ctx.strokeStyle = `rgba(255,236,170,${.7*(1-k)})`; ctx.lineWidth = r*.18; ctx.beginPath(); ctx.ellipse(x,y1+r*.6,r*(.4+k),r*(.25+.6*k),0,0,6.283); ctx.stroke(); ctx.fillStyle = '#ffe9a0'; ctx.strokeStyle = '#1c120c'; ctx.lineWidth = r*.22; ctx.beginPath(); ctx.moveTo(x-r*.42,y1-r*.35); ctx.lineTo(x+r*.38,y1-r*.42); ctx.lineTo(x+r*.03,y1+r*.42); ctx.closePath(); ctx.stroke(); ctx.fill(); }
function faNest(c,L,tt,ts,pos){   // im Nest, über der Dunkelheit
  if (!faAn()) return; const g = G, R = c.rev;
  if (R.kugel){ const p = tileC(L,ENT0()), w = ts*(1.25+R.kugel.hp*.006), r = R.kugel.n ? Math.sin(tt*(R.kugel.ruf ? 26 : 12))*ts*.03 : 0; ctx.drawImage(faKugelBild(),p.x-w/2+r,p.y-w*.56,w,w); bar(p.x,p.y-ts*.75,ts*.9,R.kugel.hp/R.kugel.m,'#d8a24a'); if (!R.kugel.ruf) faFinger(p.x,p.y-ts*1.05,tt,ts*.2); }
  for (const e of R.beben || []){ const p = tileC(L,e.i), k = 1-Math.max(0,e.t-g.t)/9, z = Math.sin(tt*38)*ts*.03*(1+k*2), W = mulberry32(e.i); ctx.save(); ctx.translate(p.x+z,p.y); ctx.strokeStyle = '#140a04'; ctx.lineCap = 'round';
    ctx.fillStyle = `rgba(28,12,4,${.35+.3*k})`; ctx.beginPath(); ctx.ellipse(0,ts*.08,ts*(.3+.24*k),ts*(.17+.14*k),.1,0,6.283); ctx.fill();   // die Erde hebt sich: Schollen kippen auf, dazwischen wird es dunkel
    for (let i=0;i<7;i++){ const a = i*.9+W()*.5, d = ts*(.2+.27*k)*(.8+W()*.4), w = ts*(.17+W()*.11), h = w*(.55+W()*.25), o = Math.sin(tt*31+i*2)*ts*.02*(1+k*2); ctx.save(); ctx.translate(Math.cos(a)*d,Math.sin(a)*d*.62+o); ctx.rotate(a+1.4+k*.4*(W()-.5)); ctx.beginPath(); ctx.moveTo(-w,h*.5); ctx.lineTo(-w*.7,-h*.55); ctx.lineTo(w*.15,-h*.8); ctx.lineTo(w*.95,-h*.2); ctx.lineTo(w*.7,h*.65); ctx.closePath(); ctx.fillStyle = ['#8f5a30','#a56d3c','#7c4a26'][i%3]; ctx.fill(); ctx.strokeStyle = '#24110a'; ctx.lineWidth = ts*.035; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
    for (let i=0;i<8;i++){ const q = (tt*1.6+i*.37)%1, a = i*.8; ctx.fillStyle = i%2 ? '#8a5a30' : '#b98148'; ctx.beginPath(); ctx.ellipse(Math.cos(a)*ts*.5*q,ts*.1-Math.sin(q*3.14)*ts*(.3+.3*k)+Math.sin(a)*ts*.16,ts*.07,ts*.05,a,0,6.283); ctx.fill(); } ctx.restore();
    nText(Math.ceil(Math.max(0,e.t-g.t))+'',p.x,p.y-ts*.75,Math.max(13,ts*.42),'#ffb36a'); if (!e.ruf) faFinger(p.x+ts*.45,p.y-ts*.75,tt,ts*.18); }
  for (const u of R.inv) if (u.hp > 0){ const p = pos(u); if (u.wolkT && g.t-u.wolkT < 1.6) faWolkeMal(p.x,p.y,(g.t-u.wolkT)/1.6,ts*1.1,u.wolkT); if (u.lade > 0){ const k = 1-u.lade/.75; ctx.fillStyle = `rgba(255,${190-70*k|0},60,${.25+.4*k})`; ctx.beginPath(); ctx.ellipse(p.x,p.y,ts*(.4+.8*k),ts*(.3+.5*k),0,0,6.283); ctx.fill(); }
    if (u.hol > 0){ const k = 1-u.hol/.45, a = u.na ?? 1.57; ctx.strokeStyle = `rgba(255,240,210,${.8*k})`; ctx.lineWidth = ts*.08; ctx.beginPath(); ctx.arc(p.x,p.y,ts*.85,a-1.1,a-1.1+2.2*k); ctx.stroke(); }
    if (u.liegt > g.t && !u.mark || u.tarn && ((u.satt || u.stN || 0) > 0 || g.t-u.tT > 14)) faFinger(p.x,p.y-ts*.75,tt,ts*.2);
    if (u.larve){ ctx.fillStyle = '#f6e8c8'; ctx.strokeStyle = '#4a2e18'; ctx.lineWidth = ts*.05; ctx.beginPath(); ctx.ellipse(p.x+Math.cos(u.na ?? 1.57)*ts*.42,p.y+Math.sin(u.na ?? 1.57)*ts*.42,ts*.2,ts*.13,.6,0,6.283); ctx.fill(); ctx.stroke(); } }
}

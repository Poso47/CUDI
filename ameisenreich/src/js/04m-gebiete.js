// ---------- Regeln der letzten vier Gebiete: Laubfall, Hochwasser, Bodenfrost, Spinnennetze (LEITFADEN: Level 32 bis 50) ----------
// Level sagt nur an: laub {t,every,n,feind,dick} · flut {t,every,dur,v,plus} · frost {t,every,dur,tief} · netze {n,innen,every}. Zustand liegt in c.rev.gb und wird mitgespeichert
const GB = {nass:.45, ertrinkt:.35, netz:.32, netzHp:9, beisst:4, arbeit:.8, radius:30, auf:14, ab:14, warn:40};
const gbL = () => (G && G.cfg && G.cfg.story) || {}, gbZ = c => c.rev.gb = c.rev.gb || {lz:0, fl:0, fr:0, nw:0, v:0, fz:0, nz:{}, nd:null};
const kingOf = (L,R) => L.kings ? L.kings[Math.min((R && R.kn) || 0, L.kings.length-1)] : L.king;
const frostOn = () => { const F = gbL().frost, c = F && G.colonies[0]; if (!c || !c.rev) return false; const B = gbZ(c), x = G.t-(B.rt ?? F.t); return x >= 0 && x < F.dur; };
// Wasser läuft in die tiefsten offenen Blöcke. Eine leere Grube ganz unten schützt alles darüber
function gNass(c){
  const v = Math.floor(gbZ(c).v+.5); if (v < 1) return null; const N = c.nest, k = N.ver+'|'+v; if (c.gnass && c.gnass.k === k) return c.gnass.s;
  const m = flow(c,'ent',[ENT0()]), l = []; for (let i=0;i<m.length;i++) if (m[i] >= 0) l.push(i); l.sort((a,b) => ((b/NW)|0)-((a/NW)|0) || Math.abs(a%NW-(NW>>1))-Math.abs(b%NW-(NW>>1)));
  c.gnass = {k, s:new Set(l.slice(0,v)), t:Math.min(...l.slice(0,v).map(i => (i/NW)|0))}; return c.gnass.s; }
function gTempo(a){   // Wasser und Netze bremsen
  const L = gbL(), c = a.c; if (!L.flut && !L.netze) return 1; const B = gbZ(c);
  if (a.inn){ const S = L.flut && gNass(c); if (S && S.has(a.inn.i) && ur(a.sp) !== 'solen') return GB.nass; return B.nz[a.inn.i] > 0 ? GB.netz : 1; }
  if (B.nd) for (const n of B.nd) if (Math.hypot(n.x-a.x,n.y-a.y) < GB.radius) return a.type === 'soldier' ? .55 : GB.netz; return 1; }
function gRaeumen(a,f){   // Sammlerinnen tragen erst das Laub weg
  f.laub -= STEP*stF(a.sp); if (f.laub > 0) return; f.laub = 0; const c = a.c, B = gbZ(c); B.lz++; fxDust(f.x,f.y,12,16); sfx('click',.3);
  if (f.feind){ f.feind = 0; const w = gbL().laub; if (G.t < 150) return; for (let i=0;i<(w.wer || 2);i++){ const b = addBug({k:'earwig', T:w.T || 1, x:f.x+(rnd()-.5)*20, y:f.y+(rnd()-.5)*20}); Object.assign(b,{n:null, od:9999, raid:9999, wave:true}); } c.rev.waveOn = true; toast('Unter dem Laub saßen Ohrwürmer! Sie folgen deiner Spur ins Nest.','danger'); alarm('now'); } }
function gNetz(c,i){ const B = gbZ(c); if (i !== ENT0() && c.nest.t[i] === 0 && !queenTiles(c).includes(i)) B.nz[i] = GB.netzHp; }
function gStep(c,dt){
  const L = gbL(), g = G; if (!L.laub && !L.flut && !L.frost && !L.netze) return; const B = gbZ(c), n10 = g.steps%10 === 0;
  if (L.laub && g.t >= (B.lt ?? L.laub.t)){ B.lt = g.t+L.laub.every; const W = L.laub, F = g.foods.filter(f => !f.regen && !(f.laub > 0) && f.amount >= 4 && Math.hypot(f.x-c.x,f.y-c.y) < 760).sort((a,b) => Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y)).slice(0,W.n+3);
    let n = 0; while (F.length && n < W.n){ const f = F.splice(rnd()*F.length|0,1)[0]; f.laub = W.dick || 18; f.feind = rnd() < (W.feind ?? .3) ? 1 : 0; n++; } B.wind = g.t; if (n){ toast('Wind weht Laub auf '+n+(n > 1 ? ' Futterstellen' : ' Futterstelle')+'. Deine Sammlerinnen räumen es weg.','rain'); sfx('rain',.3); } }
  if (L.flut){ const F = L.flut, x = g.t-(B.ft === undefined ? B.ft = F.t : B.ft), V = F.v+(F.plus || 0)*B.fl;
    if (x > -GB.warn && x < 0 && !B.fw){ B.fw = 1; toast('Der Fluss steigt. In '+sek(-x)+' Sekunden laufen '+V+' Blöcke voll, die tiefsten zuerst.','danger'); alarm('soon'); }
    if (x >= 0){ if (!B.fa){ B.fa = 1; toast('Hochwasser! Das Wasser läuft in dein Nest.','danger'); alarm('now'); }
      B.v = x < GB.auf ? V*x/GB.auf : x < GB.auf+F.dur ? V : Math.max(0,V*(1-(x-GB.auf-F.dur)/GB.ab));
      if (x >= GB.auf+F.dur+GB.ab){ B.v = 0; B.fl++; B.ft = g.t+F.every; B.fw = B.fa = 0; toast('Das Wasser ist versickert.','good'); } }
    const S = n10 && gNass(c); if (S){ const h = dt*10;
      for (const b of c.rev.brood.slice()) if (S.has(b.home ? queenTiles(c)[2] : b.i) && !(b.car && b.car.inn)){ b.hp = (b.hp ?? VO.brutHp)-1.1*h; if (b.hp <= 0){ c.rev.brood.splice(c.rev.brood.indexOf(b),1); if (g.t-(B.bw ?? -99) > 12){ B.bw = g.t; toast('Brut ist im Hochwasser ertrunken. Grabe eine Grube unter deinen Räumen.','danger'); } } }
      for (const a of c.ants) if (a.inn && !a.dead && ur(a.sp) !== 'solen' && S.has(a.inn.i)){ a.hp -= GB.ertrinkt*h; if (a.hp <= 0){ a.dead = true; c.st.lost++; dropBrood(c,a); } }
      for (const u of c.rev.inv) if (S.has(u.inn.i) && !u.king){ u.hp -= 2.2*h; if (u.hp <= 0 && !u.done){ u.done = true; invDead(c,u); } }
      const q = queenTiles(c).filter(i => S.has(i)).length; if (q){ c.hp -= .9*q*h; c.lastHit = g.t; if (g.t-g.lastWarn > 8){ g.lastWarn = g.t; toast('Die Königin steht im Wasser!','danger'); alarm('queen'); } }
      const l = zTiles(c,LAGER).filter(i => S.has(i)).length; if (l) c.food = Math.max(c.rev.qf,c.food-.12*l*h); } }
  if (L.frost){ const F = L.frost, x = g.t-(B.rt === undefined ? B.rt = F.t : B.rt), ziel = x >= 0 && x < F.dur ? F.tief : Math.max(0,F.tief-5); B.fz += Math.max(-dt*.25,Math.min(dt*.6,ziel-B.fz));
    if (x > -GB.warn/2 && x < 0 && !B.rw){ B.rw = 1; toast('Ein Schneesturm zieht auf. In '+sek(-x)+' Sekunden friert der Boden bis Tiefe '+F.tief+'.','danger'); alarm('soon'); }
    if (x >= F.dur){ B.fr++; B.rw = 0; B.rt = g.t+F.every; } }
  if (L.netze){ const W = L.netze;
    if (!B.nd){ B.nd = []; for (let i=0;i<60 && B.nd.length < W.n;i++){ const a = rnd()*6.283, r = 110+rnd()*230, x = c.x+Math.cos(a)*r, y = c.y+Math.sin(a)*r; if (x > 40 && y > 40 && x < g.W-40 && y < g.H-40 && !blockedR(x,y,14) && B.nd.every(n => Math.hypot(n.x-x,n.y-y) > 80)){ B.nd.push({x:r1(x), y:r1(y), hp:26, s:rnd()*1000|0}); reveal(x,y,2); } } }
    if (n10){ const h = dt*10; for (const a of c.ants) if (!a.dead){ const k = (a.task === 'kampf' || a.task === 'wache' || a.type === 'soldier' ? GB.beisst : GB.arbeit)*h;
        if (a.inn){ if (B.nz[a.inn.i] > 0 && (B.nz[a.inn.i] -= k) <= 0){ delete B.nz[a.inn.i]; B.nw++; } }
        else { const n = B.nd.find(n => Math.hypot(n.x-a.x,n.y-a.y) < GB.radius); if (n && a.type === 'soldier' && (n.hp -= k) <= 0){ B.nd.splice(B.nd.indexOf(n),1); B.nw++; fxDust(n.x,n.y,8,12); toast('Netz durchgebissen.','good'); } } }
      for (const i in B.nz) if (c.nest.t[i] !== 0) delete B.nz[i]; }
    if (W.innen && g.t >= (B.nt ?? W.every)){ B.nt = g.t+W.every; const q = qMap(c), l = []; for (let i=0;i<q.length;i++) if (q[i] > 1 && !c.nest.rv[i] && !B.nz[i] && i !== ENT0()) l.push(i); if (Object.keys(B.nz).length < W.innen && l.length) gNetz(c,l[rnd()*l.length|0]); } }
}
// ---- Eigenheiten der Anführer im Nest. true = beschäftigt, läuft gerade nicht weiter
function gBoss(c,u,dt){
  const K = kingOf(gbL(),c.rev), N = c.nest, g = G, q = c.chambers[0]; if (!K || !K.art) return false;
  if (K.art === 'geweih'){ if ((u.gt = (u.gt || 0)+dt) > 3.2 && u.inn.t >= 1){ u.gt = 0; const j = nb4(u.inn.i).find(j => N.t[j] === 1 && j >= NW); if (j !== undefined){ N.t[j] = 0; N.mk[j] = 0; N.ver++; g.shake = Math.max(g.shake || 0,.25); u.hitA = g.t; } } return false; }
  if (K.art === 'graebt'){ if (u.inn.t < 1) return false; const i = u.inn.i, x = i%NW, y = (i/NW)|0, wx = Math.sign(q.gx-x+(x > q.gx ? 1 : 0)), wy = Math.sign(q.gy-y), m = qMap(c)[i];
    const j = [wy ? i+wy*NW : -1, wx ? i+wx : -1].find(j => j >= NW && j < N.t.length && diggable(N.t[j]) && N.t[j] !== 2); if (j === undefined || m < 4 || Math.abs(q.gx-x)+Math.abs(q.gy-y) >= m) return false;
    u.hitA = g.t; if ((u.gt = (u.gt || 0)+dt) < 2.4) return true; u.gt = 0; N.t[j] = 0; N.mk[j] = 0; N.ver++; u.inn = {i, j, t:.01}; return true; }
  if (K.art === 'sticht'){ if (u.hitA && u.hitA !== u.hm){ u.hm = u.hitA; u.hp = Math.min(u.maxHp,u.hp+u.maxHp*(K.heilt || .012)); } return false; }
  if (K.art === 'spinnt'){ if ((u.gt = (u.gt || 0)+dt) > (u.hp < u.maxHp*.5 ? 2.6 : 4.5)){ u.gt = 0; gNetz(c,u.inn.i); for (const j of nb4(u.inn.i)) gNetz(c,j); u.hitA = g.t; } return false; }
  return false; }
function gZiel(c,goal){ const B = gbZ(c); switch (goal.k){ case 'laub': return [B.lz,'Laubhaufen wegräumen']; case 'flut': return [B.fl,'Hochwasser überstehen']; case 'frost': return [B.fr,'Schneestürme überstehen']; case 'netze': return [B.nw,'Netze durchbeißen']; } return null; }
const gbPack = B => B && {...B, nz:{...B.nz}, nd:B.nd && B.nd.map(n => ({...n}))};
// ---- Zeichnen draußen
const LAUBF = ['#e8932a','#c9541e','#f0b83a','#a83a1a','#d97a22'];
const LAUB_B = {};
function laubBild(s){ s %= 5; if (LAUB_B[s]) return LAUB_B[s]; const [q,x] = mkCv(220,220), R = mulberry32(s*77+3); x.translate(110,114); x.fillStyle = 'rgba(20,8,2,.34)'; x.beginPath(); x.ellipse(6,14,80,58,0,0,6.283); x.fill();
  for (let i=0;i<64;i++){ const t = R()*6.283, d = 74*Math.sqrt(1-i/72), a = Math.cos(t)*d*R(), b = Math.sin(t)*d*R()*.8-i*.22, l = 15+R()*10, c = LAUBF[R()*5|0]; x.save(); x.translate(a,b); x.rotate(R()*6.283); x.fillStyle = 'rgba(40,14,2,.35)'; x.beginPath(); x.moveTo(-l+2,4); x.quadraticCurveTo(0,-l*.6+4,l+2,4); x.quadraticCurveTo(0,l*.6+4,-l+2,4); x.fill();
    const g = x.createLinearGradient(0,-l*.5,0,l*.5); g.addColorStop(0,lt7(c,.35)); g.addColorStop(.5,c); g.addColorStop(1,lt7(c,-.35)); x.fillStyle = g; x.beginPath(); x.moveTo(-l,0); x.quadraticCurveTo(-l*.2,-l*.75,l,0); x.quadraticCurveTo(-l*.2,l*.75,-l,0); x.fill(); x.strokeStyle = 'rgba(60,22,4,.6)'; x.lineWidth = 1.3; x.stroke(); x.beginPath(); x.moveTo(-l*1.25,0); x.lineTo(l*.8,0); x.stroke(); x.restore(); }
  return LAUB_B[s] = q; }
function lt7(c,k){ const n = parseInt(c.slice(1),16), f = v => Math.round(k > 0 ? v+(255-v)*k : v*(1+k)); return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`; }
let NETZ_B = null;
function netzBild(){ if (NETZ_B) return NETZ_B; const [q,x] = mkCv(256,256), R = mulberry32(8), n = 13, W = []; x.translate(128,128); for (let i=0;i<n;i++) W.push([i/n*6.283+(R()-.5)*.16,104+R()*20]);
  const zug = (dx,dy,c,w) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (const [t,r] of W){ x.moveTo(dx,dy); x.lineTo(Math.cos(t)*r+dx,Math.sin(t)*r+dy); } for (let k=1;k<9;k++) for (let i=0;i<n;i++){ const [t,r] = W[i], [u,s] = W[(i+1)%n], a = k/9; const p = [Math.cos(t)*r*a,Math.sin(t)*r*a], o = [Math.cos(u)*s*a,Math.sin(u)*s*a]; x.moveTo(p[0]+dx,p[1]+dy); x.quadraticCurveTo((p[0]+o[0])*.44+dx,(p[1]+o[1])*.44+dy,o[0]+dx,o[1]+dy); } x.stroke(); };
  zug(4,6,'rgba(10,6,20,.4)',2.6); zug(0,0,'rgba(226,232,255,.9)',1.9); x.fillStyle = 'rgba(255,255,255,.95)'; for (let i=0;i<26;i++){ const [t,r] = W[R()*n|0], a = (1+(R()*8|0))/9*r; x.beginPath(); x.arc(Math.cos(t)*a,Math.sin(t)*a,2+R()*1.6,0,6.283); x.fill(); } return NETZ_B = q; }
function gBoden(){   // unter den Tieren
  const g = G, c = g.colonies[0], L = gbL(); if (!c || !c.rev || g.demo) return; const B = c.rev.gb; if (!B) return;
  if (L.laub) for (const f of g.foods) if (f.laub > 0){ const k = .55+.45*Math.min(1,f.laub/(L.laub.dick || 18)), s = Math.max(40,f.r*4.6)*k; ctx.drawImage(laubBild(f.seed|0),f.x-s/2,f.y-s/2,s,s); }
  if (B.nd) for (const n of B.nd){ const s = GB.radius*2.3; ctx.globalAlpha = .45+.55*n.hp/26; ctx.save(); ctx.translate(n.x,n.y); ctx.rotate(n.s); ctx.drawImage(netzBild(),-s/2,-s/2,s,s); ctx.restore(); } ctx.globalAlpha = 1; }
function gHimmel(){   // Wetter über allem, in Bildschirmkoordinaten
  const L = gbL(), c = G.colonies[0]; if (!c || !c.rev || G.demo) return; const B = c.rev.gb || {}, t = performance.now()/1000;
  if (L.laub && B.wind !== undefined && G.t-B.wind < 7){ const k = Math.min(1,(7-(G.t-B.wind))/2); ctx.globalAlpha = k; for (let i=0;i<26;i++){ const u = (t*(.16+i%5*.03)+i*.371)%1, x = u*(VW+80)-40, y = (i*97)%VH+Math.sin(t*2+i)*26, l = 7+i%4*2; ctx.save(); ctx.translate(x,y); ctx.rotate(t*3+i); ctx.scale(1,.4+.6*Math.abs(Math.sin(t*4+i))); ctx.fillStyle = LAUBF[i%5]; ctx.beginPath(); ctx.moveTo(-l,0); ctx.quadraticCurveTo(0,-l*.8,l,0); ctx.quadraticCurveTo(0,l*.8,-l,0); ctx.fill(); ctx.restore(); } ctx.globalAlpha = 1; }
  if (L.frost){ const s = frostOn(), n = s ? 150 : 34; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); for (let i=0;i<n;i++){ const v = s ? .55 : .1, x = ((i*137.5+t*(s ? 420 : 24)*(1+i%3*.3))%(VW+20))-10, y = ((i*71.3+t*VH*v*(.7+i%4*.15))%(VH+10))-5, r = 1+i%3*.7; ctx.moveTo(x+r,y); ctx.arc(x,y,r,0,6.283); } ctx.fill(); if (s){ ctx.fillStyle = 'rgba(206,226,244,.24)'; ctx.fillRect(0,0,VW,VH); } } }
// ---- Zeichnen im Nest
function gNest(c,L,tt){
  const S0 = gbL(), B = c.rev.gb, {ts,ox,oy,W} = L; if (!B) return;
  if (S0.frost && B.fz > .2){ const h = B.fz*ts, g = ctx.createLinearGradient(0,oy,0,oy+h); g.addColorStop(0,'rgba(214,238,255,.62)'); g.addColorStop(.75,'rgba(168,212,244,.34)'); g.addColorStop(1,'rgba(150,204,244,.1)'); ctx.fillStyle = g; ctx.fillRect(ox,oy,W,h);
    ctx.strokeStyle = 'rgba(236,250,255,.75)'; ctx.lineWidth = Math.max(1.2,ts*.035); ctx.lineCap = 'round'; ctx.beginPath(); for (let i=0;i<NW*2;i++){ const x = ox+(i+.5)*ts/2, y = oy+h+Math.sin(i*2.3)*ts*.14, l = ts*(.16+(i*7%5)*.04); if (x < -20 || x > VW+20) continue; for (let a=0;a<3.1;a+=1.047){ const u = Math.cos(a+i)*l*.62, v = Math.sin(a+i)*l*.62; ctx.moveTo(x-u,y-v); ctx.lineTo(x+u,y+v); } } ctx.stroke(); }
  const S = S0.flut && gNass(c); if (S){ const o = c.gnass.t; ctx.save(); ctx.translate(ox,oy); ctx.clip(fieldPath((a,b) => b < 0 ? a === NW>>1 : inNest(a,b) && c.nest.t[nIdx(a,b)] === 0, ts, .5)); ctx.translate(-ox,-oy); ctx.beginPath(); for (const i of S){ const a = tileC(L,i); ctx.rect(a.x-ts*.53,a.y-ts*(((i/NW)|0) === o || !S.has(i-NW) ? .34 : .55),ts*1.06,ts*(((i/NW)|0) === o || !S.has(i-NW) ? .84 : 1.05)); } const g = ctx.createLinearGradient(0,oy+o*ts,0,oy+(o+8)*ts); g.addColorStop(0,'rgba(96,196,224,.6)'); g.addColorStop(1,'rgba(20,86,140,.74)'); ctx.fillStyle = g; ctx.fill(); ctx.restore();
    ctx.strokeStyle = 'rgba(232,252,255,.9)'; ctx.lineWidth = Math.max(1.5,ts*.055); ctx.beginPath(); for (const i of S) if (!S.has(i-NW)){ const a = tileC(L,i), y = a.y-ts*.34; ctx.moveTo(a.x-ts*.5,y+Math.sin(tt*2.4+i)*ts*.03); ctx.quadraticCurveTo(a.x-ts*.2,y+Math.sin(tt*3+i)*ts*.09,a.x,y); ctx.quadraticCurveTo(a.x+ts*.25,y-Math.sin(tt*3+i)*ts*.09,a.x+ts*.5,y+Math.sin(tt*2.4+i+1)*ts*.03); } ctx.stroke(); }
  for (const i in B.nz){ const a = tileC(L,+i), s = ts*1.12; ctx.globalAlpha = .5+.5*B.nz[i]/GB.netzHp; ctx.save(); ctx.translate(a.x,a.y); ctx.rotate(+i); ctx.drawImage(netzBild(),-s/2,-s/2,s,s); ctx.restore(); } ctx.globalAlpha = 1; }
// ---- Anführer mit eigenem Aussehen: gezähmte Art auf Stufe 5 oder 3D-Bild
function kingBild(K,x,y,a,w,ph,akt = 'lauf',p = -1){
  if (!K) return false; if (K.bild && IMG[K.bild]){ const i = IMG[K.bild], h = i.height, n = i.width/h|0, f = akt === 'ruhe' || akt === 'tot' ? 0 : (((p < 0 ? ph*.3 : p)*n|0)%n+n)%n, tt = performance.now()/1000; ctx.save(); ctx.translate(x,y); ctx.rotate(a); if (akt === 'biss'){ const s = Math.sin(p*Math.PI); ctx.translate(w*(.14*s-.06*Math.sin(p*6.283)),0); ctx.scale(1+.08*s,1-.04*s); } else if (akt === 'tot'){ const s = Math.min(1,p); ctx.scale(1,Math.max(.12,Math.abs(1-1.75*s))*(s > .57 ? -1 : 1)); } else ctx.scale(1+.012*Math.sin(tt*2.4),1+.022*Math.sin(tt*2.4)); ctx.drawImage(streifBild(K.bild,f),-w/2,-w/2,w,w); ctx.restore(); return true; }
  if (K.sp && twAn(K.sp)) return twZeig(K.sp,5,akt,p < 0 ? ph*.25 : p,x,y,a,w,ctx,2);
  return false; }
// ---- Boden der Karte
function gKarte(x,R){
  const g = G, b = g.biome, B = BIOMES[b], c = g.colonies[0]; if (!B) return;
  if (B.wurzeln) for (let i=0;i<9;i++){ const s = R()*6.283, r = 260+R()*g.W*.4; let px = g.W/2+Math.cos(s)*r*1.3, py = g.H/2+Math.sin(s)*r, a = s+1.2+R()*.8; const P = [[px,py]]; for (let k=0;k<9;k++){ a += (R()-.5)*.7; px += Math.cos(a)*46; py += Math.sin(a)*46; if (c && Math.hypot(px-c.x,py-c.y) < 170) break; P.push([px,py]); } if (P.length < 4) continue;
    const zug = (dx,dy,f,w) => { x.strokeStyle = f; x.lineCap = 'round'; for (let k=1;k<P.length;k++){ x.lineWidth = Math.max(2,w*(1-k/P.length*.8)); x.beginPath(); x.moveTo(P[k-1][0]+dx,P[k-1][1]+dy); x.lineTo(P[k][0]+dx,P[k][1]+dy); x.stroke(); } }; zug(7,10,'rgba(6,10,4,.4)',34); zug(0,0,'#24160c',34); zug(0,0,'#5a3c22',29); zug(-3,-4,'#7c5732',18); zug(-5,-7,'rgba(190,142,88,.65)',6); }
  if (B.schnee){ for (let i=0;i<g.W*g.H/15000;i++){ const a = R()*g.W, d = R()*g.H, r = 30+R()*90, q = x.createRadialGradient(a,d,0,a,d,r); q.addColorStop(0,'rgba(250,253,255,.75)'); q.addColorStop(.6,'rgba(240,248,255,.4)'); q.addColorStop(1,'rgba(240,248,255,0)'); x.fillStyle = q; x.fillRect(a-r,d-r,r*2,r*2); } for (let i=0;i<g.W*g.H/900;i++){ x.fillStyle = 'rgba(255,255,255,'+(.25+R()*.5)+')'; x.fillRect(R()*g.W,R()*g.H,1.4,1.4); } }
  if (B.fluss){ const U = []; for (let y=-40;y<=g.H+40;y+=40) U.push([g.W-74+Math.sin(y*.008)*26+Math.sin(y*.021)*9,y]); const pf = d => { x.beginPath(); x.moveTo(g.W+20,-40); for (const [a,b] of U) x.lineTo(a+d,b); x.lineTo(g.W+20,g.H+40); x.closePath(); };
    for (const [d,f] of [[-74,'rgba(224,194,132,.35)'],[-52,'rgba(224,194,132,.6)'],[-28,'#d9b878'],[-9,'#b08c54']]){ pf(d); x.fillStyle = f; x.fill(); } const q = x.createLinearGradient(g.W-90,0,g.W,0); q.addColorStop(0,'#6fd0de'); q.addColorStop(.4,'#2f8fb8'); q.addColorStop(1,'#174f7c'); pf(0); x.fillStyle = q; x.fill(); x.strokeStyle = 'rgba(240,255,255,.85)'; x.lineWidth = 3.4; x.beginPath(); U.forEach(([a,b],i) => i ? x.lineTo(a+3,b) : x.moveTo(a+3,b)); x.stroke(); x.strokeStyle = 'rgba(220,250,255,.35)'; x.lineWidth = 2; for (let i=0;i<g.H/26;i++){ const y = R()*g.H, a = g.W-46+R()*40; x.beginPath(); x.moveTo(a,y); x.quadraticCurveTo(a+5,y+14,a-2,y+28+R()*20); x.stroke(); } } }

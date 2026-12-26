// Drehbuch der Probe: Hirschkäfer gegen fünf Ameisen. Jede Bewegung hat Ausholen, Treffer und Nachwirkung.
window.kampfSzene = async (grund) => {
const {Tier,FX,WINKEL,weich,kl,zuf} = KAMPF, im = new Image(); im.src = grund; await im.decode();
const K = new Tier('g2',3,268,1420,330,Math.PI), A = new Tier('myrmecia',3,128,420,320,0), B = new Tier('polyrh',3,110,250,170,.2), C = new Tier('polyrh',3,110,270,480,-.2), D = new Tier('rufa',4,126,150,330,0), E = new Tier('oeco',3,106,90,430,0);
const alle = [K,A,B,C,D,E]; let T = 0, zeit = 1, ruck = 0, ruckA = 0, kam = {x:700,y:300,z:1.05}, kz = {x:640,y:300,z:1.05}, flecken = [];
const EV = []; const bei = (t,f) => EV.push([t,f]), von = (a,b,f) => EV.push([a,f,b]);
const treffer = (wer,x,y,an,g,o = {}) => { wer.hit = T; FX.schlag(x,y,an,.7+g*.5); FX.splitter(x,y,an,3+g*4|0,o.f || (wer === K ? '#2c2036' : '#6b2a14')); if (o.blut) FX.blut(x,y,an,4+g*5|0); FX.staub(wer.x,wer.y+8,3+g*4|0,.9); wer.vx += Math.cos(an)*90*g*(o.k ?? 1); wer.vy += Math.sin(an)*90*g*(o.k ?? 1); zeit = Math.min(zeit,g > 1 ? .04 : .12); stopp = Math.max(stopp,.03+.035*g); ruck = Math.max(ruck,3+5*g); ruckA = an; };
let stopp = 0; const zu = (a,b) => Math.atan2(b.y-a.y,b.x-a.x), richt = (a,p) => Math.atan2(p[1]-a.y,p[0]-a.x);
const haengt = new Map(); const halte = (a,ziel) => { haengt.set(a,ziel); a.kie = -.05; }, los = a => haengt.delete(a);
const fuss = j => () => { const l = K.L[j]; const k = K.welt(l.h[0]+(K.lokal(...l.w)[0]-l.h[0])*.72,l.h[1]+(K.lokal(...l.w)[1]-l.h[1])*.72); return k; };
const nah = (a,...js) => js.map(j => [j,fuss(j)()]).sort((p,q) => Math.hypot(p[1][0]-a.x,p[1][1]-a.y)-Math.hypot(q[1][0]-a.x,q[1][1]-a.y))[0][0];
const wurf = (a,w,v,vh,va) => { los(a); a.vx = Math.cos(w)*v; a.vy = Math.sin(w)*v; a.vh = vh; a.h = Math.max(a.h,6); a.va = va; a.dr = [T,.0]; a.zappel = 1; a.kie = .6; a.land = q => { FX.staub(a.x,a.y,12,1.3); ruck = Math.max(ruck,4); a.hit = T-.03; a.liegt = T; a.land = null; }; };
// ---------- 1 Anmarsch und Drohen
von(0,1.75,() => { K.zieh(812,300,5.2,dt); K.dreh(Math.PI,40,dt); K.kie = .15+.12*Math.sin(T*5); });
von(0,1.6,() => { A.zieh(560,300,6,dt); A.dreh(0,40,dt); });
von(.2,3.2,() => { B.zieh(430,150,5,dt); B.dreh(zu(B,K),30,dt); C.zieh(440,470,5,dt); C.dreh(zu(C,K),30,dt); });
von(.6,6.4,() => { D.zieh(300,300,4,dt); D.dreh(zu(D,K),30,dt); E.zieh(250,420,4,dt); E.dreh(zu(E,K),30,dt); });
von(1.2,2.0,u => { A.kie += (.62-A.kie)*10*dt; A.heckH = .5*weich(u*2); A.fuehl += (.9-A.fuehl)*8*dt; K.kie += (.7-K.kie)*9*dt; });
// ---------- 2 Ameise springt an, Käfer hält dagegen, beide prallen zurück
von(2.0,2.22,() => { A.zieh(520,300,60,dt); A.duck = 1; });                                   // ausholen
bei(2.22,() => { const m = A.maul(), k = K.maul(); A.vx = (k[0]-m[0]+34)/.14*1.06; A.vh = 120; A.h = 1; FX.staub(A.x-50,A.y+6,9,1.2); });
von(2.22,2.42,() => { A.dreh(zu(A,K),60,dt); K.zieh(800,300,20,dt); });
bei(2.36,() => { const m = A.maul(), k = K.maul(); console.log('Sprung trifft, Abstand Maul zu Maul',Math.hypot(m[0]-k[0],m[1]-k[1]).toFixed(0)); A.kie = 0; treffer(K,m[0]+8,m[1],0,1.0,{k:1.2}); A.vx = -260; A.h = 0; A.vh = 0; K.kopf = .22; });
von(2.42,3.0,() => { K.kopf *= 1-7*dt; A.zieh(585,300,16,dt); A.dreh(zu(A,K),50,dt); A.kie += (.5-A.kie)*8*dt; K.dreh(zu(K,A),30,dt); });
// ---------- 3 Käfer packt sie, schüttelt sie zweimal und wirft sie weg
von(3.0,3.24,() => { K.zieh(850,302,40,dt); K.kie += (.85-K.kie)*18*dt; K.duck = 1; K.dreh(zu(K,A),60,dt); });
bei(3.24,() => { const w = zu(K,A); K.vx = Math.cos(w)*1180; K.vy = Math.sin(w)*1180; FX.staub(K.x+90,K.y,12,1.5); });
von(3.24,3.44,() => { A.zieh(575,312,6,dt); });
bei(3.43,() => { K.kie = .1; const m = K.maul(); console.log('Zange, Abstand zur Ameise',Math.hypot(m[0]-A.x,m[1]-A.y).toFixed(0)); treffer(A,m[0],m[1],Math.PI,1.1,{blut:1,k:.2}); K.vx *= .15; K.vy *= .15; A.packt = 1; A.zappel = 1; A.w0 = WINKEL(A.an-K.an); });
von(3.44,4.62,u => { const s = Math.sin((T-3.44)*10.6); K.dreh(Math.PI+s*.62,170,dt); K.zieh(760,300,8,dt); K.kopf = s*.2; });
von(3.44,4.64,() => { if (A.packt){ const m = K.maul(); A.an = K.an+A.w0*.35+Math.PI*.62-K.va*.05; const p = A.welt(-10,0); A.x += m[0]-p[0]; A.y += m[1]-p[1]; A.vx = A.vy = A.va = 0; A.h = 12; A.vh = 0; A.fuehl = 1; if (zuf() < .12) FX.blut(m[0],m[1],K.an,1); } });
bei(4.64,() => { A.packt = 0; K.kie = .8; wurf(A,-2.62,620,330,11); K.va = -5; ruck = 6; });
von(4.64,5.2,() => { K.dreh(Math.PI,26,dt); K.zieh(790,305,8,dt); K.kopf *= 1-6*dt; });
// ---------- 4 Zwei stürmen von den Seiten an und verbeißen sich in die Beine
von(3.9,5.15,() => { const jb = nah(B,2,3,4,5), jc = nah(C,...[2,3,4,5].filter(j => j !== jb)); for (const [a,z] of [[C,fuss(jc)()],[B,fuss(jb)()]]){ a.anbeissen(z,26,dt); a.dreh(richt(a,z),70,dt); a.kie += (.6-a.kie)*10*dt; } });
bei(5.12,() => { const p = fuss(B.y < K.y ? 4 : 5); B.bein = p; });
bei(5.14,() => { const jb = nah(B,2,3,4,5), jc = nah(C,...[2,3,4,5].filter(j => j !== jb)); B.j = jb; C.j = jc; halte(B,fuss(jb)); halte(C,fuss(jc)); for (const a of [B,C]){ const n = a.maul(), m = fuss(a.j)(); console.log('Biss ins Bein, Abstand',Math.hypot(n[0]-m[0],n[1]-m[1]).toFixed(0)); treffer(K,m[0],m[1],zu(a,K),.55,{k:.4}); } });
von(5.2,6.95,u => { // Käfer bockt und dreht sich, die Ameisen hängen dran und schleudern hinterher
  const s = Math.sin((T-5.2)*7.4); K.dreh(Math.PI+s*1.05+(T-5.2)*.25,95,dt); K.zieh(800+Math.sin(T*9)*46,312+Math.cos(T*6.3)*34,26,dt); K.heckH = .4*Math.abs(s); K.kie = .4+.4*Math.abs(Math.sin(T*8)); if (zuf() < .16) FX.staub(K.x+(zuf()-.5)*170,K.y+(zuf()-.5)*110,1,1); });
bei(6.42,() => { const w = zu(K,C); treffer(C,C.x,C.y,w,.8,{k:.2}); wurf(C,w,560,300,-12); });
// ---------- 5 Säure: die große Ameise krümmt den Hinterleib nach vorn und spritzt
von(6.2,7.1,() => { D.zieh(430,310,7,dt); D.dreh(zu(D,K),50,dt); });
von(7.0,8.35,u => { const q = weich(u*3.4)-weich((u-.82)*5); D.heckH = 1.05*q; D.kie = .2+.5*q; D.duck = q; D.dreh(zu(D,K),60,dt); });
von(7.32,7.98,() => { const m = D.maul(), w = zu(D,K)+(zuf()-.5)*.16, ab = Math.hypot(K.x-m[0],K.y-m[1])-25, t = .42, v = ab/t*(.9+zuf()*.2); for (let i=0;i<2;i++) if (zuf() < .5) FX.saeure(m[0],m[1],Math.cos(w)*v,Math.sin(w)*v,14,130+zuf()*30); D.vx -= Math.cos(w)*5; });
von(7.72,9.6,() => { if (zuf() < .22) FX.dampf(K.x+(zuf()-.5)*120,K.y+(zuf()-.5)*60); });
bei(7.78,() => { K.hit = T; K.vx += 260; });
von(7.7,8.7,() => { const s = Math.sin((T-7.7)*15); K.zieh(860,315,14,dt); K.dreh(Math.PI-.15+s*.32,110,dt); K.kopf = s*.4; K.kie = .75; K.zappel = 0; });
// ---------- 6 Die Geworfene rappelt sich auf, nimmt Anlauf und springt dem Käfer in den Nacken
von(8.0,8.62,() => { A.zieh(585,200,9,dt); A.dreh(zu(A,K),60,dt); A.kie = .6; });
bei(8.62,() => { const z = K.welt(66,0), t = .42; A.vx = (z[0]-A.x-40)/t; A.vy = (z[1]-A.y)/t; A.vh = 215; A.h = 1; A.spr = 1; FX.staub(A.x,A.y+6,10,1.2); });
von(8.62,9.02,() => { A.vx += A.vx*.8*dt; A.vy += A.vy*.8*dt; A.dreh(zu(A,K),50,dt); A.kie = .8; A.zappel = 0; });
bei(9.03,() => { A.spr = 0; A.reitet = 1; const m = K.welt(92,0); console.log('Nackensprung, Abstand',Math.hypot(m[0]-A.x,m[1]-A.y).toFixed(0)); treffer(K,m[0],m[1],zu(A,K),1.25,{blut:1,k:1.1}); });
bei(8.75,() => { C.lauf = 1; }); 
von(8.3,9.5,() => { const p = fuss(C.j)(); C.anbeissen(p,22,dt); C.dreh(richt(C,p),60,dt); C.kie = .6; });
bei(9.5,() => { const p = fuss(C.j); halte(C,p); const n = C.maul(), m = p(); console.log('Biss C, Abstand',Math.hypot(n[0]-m[0],n[1]-m[1]).toFixed(0)); treffer(K,m[0],m[1],zu(C,K),.5,{k:.3}); });
von(8.5,9.75,() => { const p = fuss(E.jj ??= [0,1,2,3,4,5].filter(j => j !== B.j && j !== C.j).sort((a,b) => Math.hypot(fuss(a)()[0]-E.x,fuss(a)()[1]-E.y)-Math.hypot(fuss(b)()[0]-E.x,fuss(b)()[1]-E.y))[0])(); E.anbeissen(p,34,dt); E.dreh(richt(E,p),60,dt); E.kie = .6; });
bei(9.75,() => { halte(E,fuss(E.jj)); const n = E.maul(), m = fuss(E.jj)(); console.log('Biss E, Abstand',Math.hypot(n[0]-m[0],n[1]-m[1]).toFixed(0)); treffer(K,m[0],m[1],zu(E,K),.5,{k:.3}); });
von(9.03,11.0,() => { const s = Math.sin((T-9)*12.5)*Math.max(.42,1-(T-9)*.3); K.dreh(Math.PI+s*.5,90,dt); K.zieh(850+Math.cos(T*5.2)*60,312+Math.sin(T*6.8)*30,22,dt); K.kopf = s*.35; K.kie = .5+.35*Math.sin(T*16); A.kie = .05+.09*Math.sin(T*30); if (zuf() < .10){ const m = A.maul(); FX.blut(m[0],m[1],zuf()*6.28,1); } });
// ---------- 7 Alle ziehen in ihre Richtung, ein Bein reißt ab, der Käfer kippt auf den Rücken
von(10.1,11.0,() => { for (const a of [B,C,E]) a.stemmt = 1; });
bei(11.0,() => { const j = 1; const wer = [B,C,E].sort((a,b) => Math.abs(b.y-K.y)-Math.abs(a.y-K.y))[0]; const m = wer.maul(); treffer(K,m[0],m[1],zu(K,wer),1.3,{blut:1,k:-.6}); K.wund = 1; los(wer); const w = zu(K,wer); wer.vx = Math.cos(w)*420; wer.vy = Math.sin(w)*420; wer.traegt = 1; });
bei(11.45,() => { for (const a of [B,C,E]) if (haengt.has(a)){ los(a); const w = zu(K,a); a.vx = Math.cos(w)*240; a.vy = Math.sin(w)*240; } K.vh = 210; K.h = 1; K.kippt = T; A.reitet = 0; A.dr = null; A.roll = 1; A.vx = -330; A.vy = -150; A.vh = 190; A.h = 14; A.kie = .5; A.land = () => FX.staub(A.x,A.y,8,1); K.land = () => { for (let i=0;i<26;i++){ const w = i/26*6.283; FX.staub(K.x+Math.cos(w)*140,K.y+12+Math.sin(w)*96,1,2); } ruck = 13; K.va *= .2; stopp = .05; zeit = .1; }; });
von(11.45,12.0,() => { const u = weich((T-11.45)/.42); K.roll = Math.cos(u*Math.PI); });
bei(12.0,() => { K.roll = -1; K.zappel = 1; });
bei(13.0,() => { K.zappel = 0; K.tot = 1; });
// ---------- 8 Ruhe: sie tasten ihn ab und heben die Fühler
von(12.1,15.2,() => { const P = [[A,690,265],[B,760,185],[C,800,455],[D,610,375],[E,985,420]]; for (const [a,x,y] of P){ a.zieh(x,y,5,dt); a.dreh(zu(a,K),26,dt); a.kie += (.12-a.kie)*4*dt; a.heckH *= 1-3*dt; a.fuehl += ((T > 13.3 ? 1 : .35)-a.fuehl)*4*dt; } });
// Kamera: folgt dem Geschehen und rückt vor den Treffern heran
const KAM = [[0,700,300,1.05],[1.7,715,300,1.36],[2.3,720,300,1.62],[3.0,740,300,1.5],[3.5,710,300,1.85],[4.55,700,300,1.72],[5.0,650,275,1.24],[5.6,790,312,1.6],[6.9,760,312,1.45],[7.4,660,310,1.36],[8.5,740,285,1.34],[9.05,830,300,2.0],[10.3,840,312,1.68],[11.0,840,312,1.85],[11.9,840,315,1.62],[13.2,810,315,1.4],[15.2,800,315,1.24]];
let dt = 1/120;
const tick = () => { if (stopp > 0) stopp -= dt; else zeit += (1-zeit)*Math.min(1,18*dt); const echt = dt; dt = echt*zeit; const T0 = T; T += dt;
  for (const e of EV) if (e.length === 2 ? e[0] > T0 && e[0] <= T || e[0] === 0 && T0 === 0 : T >= e[0] && T < e[2]) e[1](e.length > 2 ? (T-e[0])/(e[2]-e[0]) : 0);
  for (const a of alle){ if (a.liegt !== undefined){ const u = T-a.liegt; if (u < .05) a.roll = -1; if (u > .95){ if (!a.auf){ a.auf = 1; a.vh = 120; a.h = 1; a.zappel = 0; } a.roll = -Math.cos(weich((u-.95)/.26)*Math.PI); if (u > 1.22){ a.roll = 1; a.liegt = undefined; a.auf = 0; a.kie = .3; } } } else if (a.land && a !== K && a.dr) a.roll = Math.cos((T-a.dr[0])*13);
    if (a.tot) a.L.forEach((l,j) => { const z = a.welt(l.h[0]+(l.f[0]-l.h[0])*(.46+.03*Math.sin(T*9+j*2)*Math.max(0,1-(T-13)*.7)),l.h[1]+(l.f[1]-l.h[1])*.42); l.w[0] += (z[0]-l.w[0])*5*dt; l.w[1] += (z[1]-l.w[1])*5*dt; l.u = 1; }); 
    if (a.tot){ a.vx = a.vy = a.va = 0; continue; } a.schritt(dt,T); }
  for (const [a,z] of haengt){ let p = z(), w = Math.atan2(p[1]-a.y,p[0]-a.x); a.an += WINKEL(w-a.an)*Math.min(1,20*dt); const m = a.maul(), dx = p[0]-m[0], dy = p[1]-m[1], g = Math.hypot(dx,dy); a.x += dx; a.y += dy; a.vx += dx/Math.max(dt,.002)*.05; a.vy += dy/Math.max(dt,.002)*.05; const aus = Math.atan2(a.y-K.y,a.x-K.x), kr = a.stemmt ? 1500 : 500; a.vx += Math.cos(aus)*kr*dt; a.vy += Math.sin(aus)*kr*dt; a.kopf = Math.sin(T*24+a.ph)*(a.stemmt ? .16 : .08); a.kie = -.04; if (g > 3 && zuf() < .05) FX.staub(a.x,a.y,1,.8); if (a.stemmt && zuf() < .09) FX.staub(a.x-Math.cos(a.an)*30,a.y-Math.sin(a.an)*30,1,.7); }
  if (A.reitet){ const p = K.welt(44,0); A.x += (p[0]-A.x)*Math.min(1,34*dt); A.y += (p[1]-A.y)*Math.min(1,34*dt); A.an += WINKEL(K.an+Math.sin(T*8)*.16-A.an)*Math.min(1,20*dt); A.h = 13; A.vh = 0; A.vx = A.vy = 0; A.kopf = Math.sin(T*22)*.2; A.L.forEach((l,j) => { const z = A.welt(l.f[0]*.82,l.f[1]*.72); l.w = z; l.u = 1; }); }
  // Körper schieben sich beiseite, keiner steht im anderen
  for (let i=0;i<alle.length;i++) for (let j=i+1;j<alle.length;j++){ const a = alle[i], b = alle[j]; if (a.h > 8 || b.h > 8 || haengt.has(a) || haengt.has(b) || A.packt && (a === A || b === A)) continue; const r = (a === K ? 98 : 34)+(b === K ? 98 : 34), dx = b.x-a.x, dy = b.y-a.y, d = Math.hypot(dx,dy) || 1; if (d < r){ const q = (r-d)*Math.min(1,14*dt), s = a === K ? 0 : .5; a.x -= dx/d*q*s; a.y -= dy/d*q*s; b.x += dx/d*q*(1-s); b.y += dy/d*q*(1-s); } }
  FX.schritt(dt); ruck *= 1-9*echt; dt = echt; let i = 0; while (i < KAM.length-2 && T > KAM[i+1][0]) i++; const p = KAM[i], q = KAM[i+1], u = weich((T-p[0])/(q[0]-p[0])); kz = {x:p[1]+(q[1]-p[1])*u,y:p[2]+(q[2]-p[2])*u,z:p[3]+(q[3]-p[3])*u}; for (const k in kam) kam[k] += (kz[k]-kam[k])*Math.min(1,9*echt); };
const [c,x] = mkCv(1280,590);
const mal = () => { x.setTransform(1,0,0,1,0,0); const w = Math.sin(performance.now()), rx = Math.cos(ruckA)*ruck*Math.sin(T*70), ry = Math.sin(ruckA)*ruck*Math.sin(T*70)+ruck*.3*Math.cos(T*55); x.setTransform(kam.z,0,0,kam.z,640-kam.x*kam.z+rx,295-kam.y*kam.z+ry); x.imageSmoothingQuality = 'high'; x.drawImage(im,-160,-150,1700,900);
  FX.mal(x,true); const R = alle.slice().sort((a,b) => (a.h > 8 || a.reitet ? 1 : 0)-(b.h > 8 || b.reitet ? 1 : 0) || (haengt.has(a) ? 1 : 0)-(haengt.has(b) ? 1 : 0) || a.y-b.y); for (const a of R) if (!a.reitet) a.schatten(x); for (const a of R) a.mal(x,T); FX.mal(x,false); };
let n = 0; return {tick,mal,c,t:() => T,bild:(fps) => { for (let i=0;i<120/fps;i++) tick(); mal(); return c.toDataURL('image/jpeg',.92); },vor:n => { while (n--) tick(); },bis:t => { while (T < t) tick(); mal(); return c.toDataURL('image/jpeg',.9); }};
};

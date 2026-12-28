// Schattenfächer in 3D, Maß für Maß nach der bestätigten Zeichnung (KID.schatten, fünf Stufen in legendaer.js).
// Einheiten wie dort: x nach vorn, z zur Seite, 440 Breite. Aussehen nicht ändern ohne Wort des Nutzers.
window.TIER3D = window.TIER3D || {};
(() => {
  const {M,neu,leib,kugel,rohr,gitter,fest,laden,farbe,glatt} = D3, TAU = Math.PI*2, mix = (a,b,u) => a+(b-a)*u, kl = (x,a,b) => Math.min(b,Math.max(a,x));
  const hex = c => '#'+c.map(v => Math.round(kl(v,0,1)*255).toString(16).padStart(2,'0')).join(''), mi = (a,b,u) => { const A = farbe(a), B = farbe(b); return hex(A.map((v,i) => mix(v,B[i],u))); }, dk = (c,u) => mi(c,'#000000',u), lt = (c,u) => mi(c,'#ffffff',u);
  const OL = '#1a0f0a', N = {a:'#6a3a9a',b:'#ff7ac8',c:'#4a2a72',k:'#8a4ac0',acc:'#ffb0e0',leg:'#4a2a6a',wing:'#5a2a9a',wing2:'#ff6ab0',eye:'#a8ff5a'}, FIN = {...N,a:'#2a1450',c:'#1e0e3c',k:'#5a2a9a',acc:'#ffc0f0',wing:'#1e0e3c',wing2:'#c87aff',eye:'#f4ffe0'};
  const AUG = [[1.12,OL],[1,'#c890ff'],[.8,'#4a2070'],[.62,'#ff8ad0'],[.42,'#ffe0a0'],[.3,'#1a0a2c']];
  // Hinterleib: Blatt mit Spitze, Mittelrippe, sieben Rippenpaaren
  const HL = [[12,1,-1,1],[2,13,-13,20],[-26,20,-19,32],[-60,23,-22,38.5],[-92,21,-19,36],[-122,15,-13,25],[-150,9,-5,11],[-172,7,3,1]];
  const quer = x => { let a = 0, b = 1; for (let i=0;i<22;i++){ const m = (a+b)/2; glatt(HL,m)[0] > x ? a = m : b = m; } return glatt(HL,(a+b)/2); }, auf = (x,z) => { const [,o,u,w] = quer(x), s = kl(z/Math.max(1,w),-1,1); return (o+u)/2+(o-u)/2*Math.sqrt(1-s*s); };
  const band = (g,P,b0,b1,c,n = 9) => gitter(g,(u,v) => { const p = P(u), q = P(Math.min(1,u+.02)), r = P(Math.max(0,u-.02)), dx = q[0]-r[0], dz = q[2]-r[2], l = Math.hypot(dx,dz) || 1, k = (v-.5)*mix(b0,b1,u); return [p[0]-dz/l*k,p[1],p[2]+dx/l*k]; },n,1,c);
  const leibG = F => { const g = neu(); leib(g,HL,(u,v) => { const s = Math.cos(v*TAU); return s < -.35 ? dk(F.a,.4) : s > .72 ? mi(F.a,'#ffffff',.1) : F.a; },30,24);
    band(g,u => { const x = mix(8,-170,u); return [x,auf(x,0)+1.1,0]; },5.5,2,F.b,30);
    for (let i=0;i<7;i++) for (const s of [-1,1]){ const x0 = -8-i*22; band(g,u => { const x = x0-26*u, z = s*quer(x)[3]*Math.min(.985,u*1.02); return [x,auf(x,z)+1,z]; },4.6,2.6,F.b,12); } return g; };
  const augeAuf = (g,x,z,q) => AUG.forEach(([m,c],i) => { gitter(g,(u,v) => { const a = v*TAU, X = x+Math.cos(a)*u*q*m, Z = z+Math.sin(a)*u*q*m*.86; return [X,auf(X,Z)+1.8+i*.55,Z]; },4,26,c); if (i === 5) kugel(g,[x+q*.1,auf(x,z)+5,z-q*.1],q*.09,'#ffffff',5,8); });
  const augenG = st => { const g = neu(), L = [null,null,[[-54,18,15]],[[-46,20,16],[-92,17,13]],[[-46,20,17],[-92,17,14]],[[-46,20,19],[-94,17,15]]][st]; for (const [x,z,q] of L) for (const s of [-1,1]) augeAuf(g,x,z*s,q); return g; };
  // Brust schlank und angehoben, Kopf sechseckig mit zwei großen Augen
  const HO = x => 34*Math.pow(kl(x/98,0,1),1.25);
  const brustG = F => { const g = neu(); leib(g,[[-8,8,-8,8],[8,15,-14,17],[34,18,-9,19],[62,29,3,15],[86,40,16,12],[104,43,24,9]],(u,v) => { const s = Math.cos(v*TAU); return s < -.4 ? dk(F.c,.35) : s > .8 ? lt(F.c,.12) : F.c; },22,20); return g; };
  const kopfG = F => { const g = neu(), S = [[94,8,-8,10],[104,14,-11,24],[118,17,-14,36],[131,13,-13,31],[140,7,-10,17],[146,2,-6,5]]; gitter(g,(u,v) => { const [x,o,b,w] = glatt(S,u), a = v*TAU, e = c => Math.sign(c)*Math.pow(Math.abs(c),.72); return [x,(o+b)/2+e(Math.cos(a))*(o-b)/2,e(Math.sin(a))*w]; },20,28,(u,v) => { const s = Math.cos(v*TAU); return s < -.4 ? dk(F.k,.35) : s > .75 ? lt(F.k,.13) : F.k; });
    for (const s of [-1,1]) rohr(g,[[141,-4,s*7,3.4],[149,-9,s*5,2.4],[151,-14,s*1.5,.8]],F.c,7,7,1); return g; };
  const augG = F => { const g = neu(); for (const s of [-1,1]) kugel(g,[118,7,s*31],[15,16,14],(u,v) => { const A = u*Math.PI, bx = -Math.cos(A), by = Math.sin(A)*Math.cos(v*TAU), bz = Math.sin(A)*Math.sin(v*TAU)*s; return Math.hypot(bx-.35,by-.68,bz-.6) < .34 ? '#ffffff' : by > .15 ? lt(F.eye,.28) : by > -.45 ? F.eye : dk(F.eye,.28); },26,34); return g; };
  const fuehG = F => { const g = neu(); for (const s of [-1,1]) rohr(g,[[126,12,s*9,2.6],[146,26,s*16,2.2],[166,34,s*26,1.7],[184,31,s*30,.7]],u => (u*13|0)&1 ? F.leg : lt(F.leg,.22),22,7,1); return g; };
  // Fangarm: schmaler Oberarm im Bogen, dicker Schenkel mit dunklen Zähnen, pinke Klaue
  const arm = (F,s) => { const g = neu(), P = [[118,12,s*60],[146,20,s*51],[170,25,s*42],[190,28,s*30]], dick = [[.0,8],[.25,13],[.55,12.5],[.8,9.5],[1,3]], r = u => { let i = 0; while (i < 3 && dick[i+1][0] < u) i++; const [a,x] = dick[i], [b,y] = dick[i+1], q = (u-a)/(b-a); return mix(x,y,q*q*(3-2*q)); };
    rohr(g,[[74,18,s*11,7],[88,8,s*36,6.4],[104,3,s*55,6],[122,11,s*61,7.5]],u => u > .25 && u < .7 ? lt(F.leg,.12) : F.leg,18,10,1);
    rohr(g,[0,.14,.3,.5,.7,.86,1].map(u => [...glatt(P,u),r(u)]),(u,v) => { const c = Math.cos(v*TAU); return c > .62 ? lt(F.k,.16) : c < -.5 ? dk(F.k,.32) : F.k; },26,16,1);
    for (let i=0;i<5;i++){ const u = .2+i*.155, p = glatt(P,u), q = r(u); D3.kegel(g,[p[0]+3,p[1]-q*.25,p[2]-s*q*.82],[p[0]+8,p[1]-q*.3,p[2]-s*(q+13-i)],4.6,'#2a1236',8); }
    rohr(g,[[188,28,s*31,5],[176,24,s*20,4.6],[158,20,s*17,3.8],[140,17,s*23,1]],F.acc,16,9,1); return g; };
  // Flügelblatt: dunkel am Ansatz, pinke Spitze, Adern, Augenfleck auf jedem zweiten
  const fluegG = (F,i) => { const g = neu(), l = 150-i*7, W = u => 25*(3*u*(1-u)*(1-u)*.98+3*u*u*(1-u)*1.02+.24*(1-u)*(1-u)*(1-u)), wo = (u,s) => (1-s*s)*3.2+Math.sin(u*Math.PI)*5, f0 = dk(F.wing,.5), ader = mi(F.wing,F.acc,.62);
    gitter(g,(u,v) => { const s = v*2-1; return [u*l,wo(u,s),s*W(u)]; },34,10,u => u < .6 ? mi(f0,F.wing,Math.min(1,u/.5)) : mi(F.wing,F.wing2,kl((u-.6)/.34,0,1)));
    for (const s of [-1,1]) rohr(g,Array.from({length:15},(_,k) => { const u = mix(.02,1,k/14); return [u*l,wo(u,s),s*W(u),1.9]; }),OL,28,5,0);
    for (const seite of [1,-1]){ const b = (u0,s0,u1,s1,k) => band(g,q => { const u = mix(u0,u1,q), s = mix(s0,s1,q); return [u*l,wo(u,s)+seite*.9,s*W(u)]; },k,k*.6,ader,8); b(.08,0,.95,0,3); for (let k=1;k<5;k++) for (const s of [-1,1]) b(k/5,0,Math.min(.97,k/5+18/l),s*.72,2.6);
      if (i%2 === 0){ const sc = (r,c,h,dx = 0,dz = 0) => gitter(g,(u,v) => { const a = v*TAU, x = l*.76+dx+Math.cos(a)*u*r, z = dz+Math.sin(a)*u*r*.9, q = x/l; return [x,wo(q,kl(z/W(q),-1,1))+seite*h,z]; },3,26,c); sc(17.2,OL,1.4); sc(14.6,F.acc,2); sc(8,'#1a0820',2.7); sc(2.8,'#ffffff',3.4,3,-3); } } return g; };
  // Blattschleppe ab Stufe 3, mit Augen ab Stufe 4
  const schlG = (l,c,auge) => { const g = neu(), W = u => l*.2*Math.pow(Math.sin(Math.PI*Math.pow(u,.8)),.8), wo = u => Math.sin(u*Math.PI)*6, ad = lt(c,.42); gitter(g,(u,v) => { const s = v*2-1; return [u*l,wo(u)+(1-s*s)*3,s*W(u)]; },30,8,(u,v) => v > .5 ? c : dk(c,.14));
    for (const seite of [1,-1]){ for (const s of [-1,1]) if (seite > 0) rohr(g,Array.from({length:13},(_,k) => { const u = mix(.02,1,k/12); return [u*l,wo(u),s*W(u),1.8]; }),OL,24,5,0); const b = (u0,s0,u1,s1,k) => band(g,q => { const u = mix(u0,u1,q), s = mix(s0,s1,q); return [u*l,wo(u)+(1-s*s)*3+seite*.9,s*W(u)]; },k,k*.5,ad,8); b(.05,0,.97,0,8); for (let k=1;k<5;k++) for (const s of [-1,1]) b(k*.17,0,k*.17+.13,s*.86,6);
      if (auge) AUG.forEach(([m,f],i) => gitter(g,(u,v) => { const a = v*TAU, x = 164+Math.cos(a)*u*17*m, z = Math.sin(a)*u*17*m*.86; return [x,wo(x/l)+3+seite*(1.4+i*.6),z]; },3,26,f)); } return g; };
  // Stufe 5: dunkle Scheibe mit hellem Rand und Zacken, wie gezeichnet
  const scheibeG = nr => { const g = neu(); if (!nr) gitter(g,(u,v) => { const a = v*TAU, r = u*147; return [Math.cos(a)*r,0,Math.sin(a)*r]; },6,72,'#0c0618'); else if (nr === 1) gitter(g,(u,v) => { const a = v*TAU, q = u*TAU, r = 151.5+Math.cos(q)*4.5; return [Math.cos(a)*r,Math.sin(q)*4,Math.sin(a)*r]; },8,96,'#fff0ff'); else for (let i=0;i<26;i++){ const a = i/26*TAU, l = i&1 ? 186 : 210, A = Math.cos(a), Z = Math.sin(a); gitter(g,(u,v) => { const s = (v-.5)*2, w = 14*(1-u), r = mix(140,l,u); return [A*r-Z*w*s,(1-Math.abs(s))*2,Z*r+A*w*s]; },3,4,i&1 ? '#ffc8f0' : '#b88aff'); } return g; };
  // Bewegungen: p läuft 0..1. Jede Haltung gibt nur Abweichungen von der Ruhe an
  const wei = (a,b,x) => { x = kl((x-a)/(b-a),0,1); return x*x*(3-2*x); }, puls = (a,b,c,d,x) => wei(a,b,x)*(1-wei(c,d,x));
  const HALT = {
    ruhe:() => ({stell:.32}), lauf:p => ({stell:.14,gang:p+1e-4,neig:.02*Math.sin(p*TAU*2),fau:.3}),
    trag:p => ({stell:.14,gang:p+1e-4,fau:.12,hoch:.16,last:1}),
    grab:p => { const q = puls(.25,.42,.5,.8,p); return {neig:-.24,fau:mix(.8,-.5,q),nick:-.2,ruck:12*q}; },
    // Fangschlag: Ausholen, zuschnappen, festhalten, zurück
    biss:p => { const aus = puls(0,.28,.32,.4,p), hin = puls(.34,.42,.62,.95,p); return {fau:aus-1.1*hin,ruck:-14*aus+46*hin,neig:.12*aus-.16*hin,stell:.25*aus+.4*hin,nick:-.15*hin,zitter:hin}; },
    // Schreckstarre: ducken, aus dem Versteck springen, landen, Fächer aufreißen, alles erstarrt, langsam schließen
    kraft:p => { const du = puls(0,.12,.14,.2,p), fl = kl((p-.15)/.17,0,1), auf = puls(.31,.38,.84,1,p), la = puls(.3,.33,.35,.42,p); return {dy:-30*du-22*la+20*auf*(1-la)+(fl > 0 && fl < 1 ? 150*Math.sin(fl*Math.PI) : 0),neig:-.1*du+.34*(fl > 0 && fl < 1 ? Math.cos(fl*Math.PI) : 0)+.36*auf,stell:auf,offen:auf,fau:.6*du,nick:-.28*auf,zitter:auf*(p < .5 ? 1 : .35),starr:puls(.38,.42,.8,.86,p)}; },
    treffer:p => { const q = puls(0,.12,.3,1,p); return {ruck:-34*q,neig:.22*q,roll:.12*q,nick:.25*q,stell:.3*q,zitter:q}; },
    wund:p => ({stell:.1,gang:p+1e-4,hink:1,neig:-.07+.05*Math.sin(p*TAU),roll:.09*Math.sin(p*TAU),nick:-.15,wund:2}),
    tot:p => { const q = wei(.12,.62,p); return {roll:2.3*q,dy:-38*q+34*Math.sin(Math.PI*kl((p-.12)/.5,0,1)),neig:-.3*q,krumm:wei(.45,1,p),stell:.5*q,fau:.8*wei(.5,1,p),nick:-.2*q,wund:2}; }};
  TIER3D.schatten = (h,x,z,o) => { const hp = o.akt ? HALT[o.akt](o.ph || 0) : {}, {ry = 0,q = .5,st = 5,t = 0,stell = 0,neig = 0,kopf = 0,nick = 0,fau = 0,offen = 0,gang = 0,zitter = 0,wund = 0,krumm = 0,roll = 0,dy = 0,ruck = 0,hink = 0,hoch = 0,y} = {...o,...hp}, F = st > 4 ? FIN : N, K = 'sf'+(st > 4 ? 'f' : ''), T = (k,f) => h.teil(K+k,() => laden(fest(f(),0)));
    const fein = kl(q*2.5,.42,1), leg = (m,Mx,p) => { const e = {m,M:Mx,...h.TON,linie:1.7,zwei:1,matt:1,hell:.06,...p}; e.linie *= fein; h.D.push(e); }, lebt = krumm || hp.starr ? 0 : 1, atem = Math.sin(t*1.7)*lebt, B = M.kette(M.ort(x,y ?? h.bodY(x,z),z),M.ry(ry),M.gr(q),M.ort(ruck,Math.max(dy,-60),0),M.ort(0,84,0),M.rx(roll),M.ort(0,-84,0)), R = M.kette(B,M.ort(0,84+3*atem,0),M.rz(.1+neig));
    leg(T('hl',() => leibG(F)),M.kette(R,M.rz(-.06+.03*atem))); if (st > 1) leg(T('ha'+st,() => augenG(st)),M.kette(R,M.rz(-.06+.03*atem)),{linie:0}); leg(T('br',() => brustG(F)),R);
    const H = M.kette(R,M.ort(98,34,0),M.ry(kopf),M.rz(nick-.1),M.ort(-98,0,0)); leg(T('ko',() => kopfG(F)),H); leg(T('au',() => augG(F)),H,{hell:krumm ? .15 : st > 4 ? .75 : .5,linie:1.5}); leg(T('fu',() => fuehG(F)),M.kette(H,M.ort(126,12,0),M.rz(.09*Math.sin(t*2.3)*lebt-.5*krumm),M.ort(-126,-12,0)),{linie:1.2});
    // Fangarme: fau 1 = gefaltet, 0 = Ruhe, unter 0 = vorgeschnellt; offen spreizt sie zur Seite
    for (const s of [-1,1]) leg(T('ar'+s,() => arm(F,s)),M.kette(R,M.ort(74,18+10*hoch,s*11),M.rz((fau > 0 ? .55 : .2)*fau+.34*hoch+.05*atem),M.ry(-s*(.5*offen-.1*Math.max(0,-fau))),M.gr(1-.16*Math.max(0,fau)+.2*Math.max(0,-fau),1,1),M.ort(-74,-18,-s*11)));
    // sechs dünne Beine, Füße bleiben am Boden. Verletzt fehlen welche, der Stumpf bleibt
    [[34,24,66,74,112,104],[8,28,4,88,-14,122],[-18,24,-52,76,-104,98]].forEach(([hx,hz,kx,kz,fx,fz],j) => { for (const s of [-1,1]){ const nr = j*2+(s > 0 ? 1 : 0), ab = nr === 5 && wund > 0 || nr === 2 && wund > 1, p = gang ? ((gang+((j+(s > 0 ? 1 : 0))%2)*.5)%1+1)%1 : .3, vo = gang ? (p < .55 ? 20-40*p/.55 : -20+40*(p-.55)/.45) : 0, kr = Math.round(krumm*8)/8, luft = dy > 24 ? Math.min(1,(dy-24)/70) : 0, lu = Math.round(luft*6)/6, sen = dy < 0 && !krumm ? Math.round(-dy/5)*5 : 0, he = gang && p > .55 ? Math.sin((p-.55)/.45*Math.PI)*22*(hink && s > 0 ? .4 : 1) : 0, i = gang ? Math.round(p*18)+'h'+(hink*s) : 99;
      leg(T('b'+j+s+i+'k'+kr+'l'+lu+'s'+sen+(ab ? 'x' : ''),() => { const g = neu(), ky = [104,76,74][j], k = [mix(kx+vo*.45,hx+(kx-hx)*.6,kr),mix(ky,118,kr)+he*.7+sen*.7-16*lu,s*mix(kz,42,kr)], f = [mix(mix(fx+vo,hx,kr),fx-46,lu),mix(mix(7+he+sen,72,kr),34,lu),s*mix(mix(fz,12,kr),fz*.7,lu)]; if (ab){ const e = [mix(hx,k[0],.75),ky-3+he*.5,s*mix(hz,kz,.75)]; rohr(g,[[hx,80,s*hz*.6,7],[mix(hx,k[0],.4),mix(80,ky,.5),s*mix(hz,kz,.4),6.6],[...e,5.4]],lt(F.leg,.2),10,10,0); kugel(g,e,5.6,'#ff8ad0',7,9); return g; }
        rohr(g,[[hx,80,s*hz*.6,7],[mix(hx,k[0],.5),mix(80,k[1],.62),s*mix(hz,kz,.5),6.6],[...k,5]],u => u > .2 && u < .85 ? lt(F.leg,.2) : F.leg,12,10,1); rohr(g,[[...k,5],[mix(k[0],f[0],.55),mix(k[1],f[1],.5),mix(k[2],f[2],.62),4.2],[...f,3.4],[f[0]+13,f[1]-4.5,f[2]+s*3,1.8]],u => u > .74 ? F.leg : lt(F.leg,.2),16,9,1); kugel(g,k,6.2,F.acc,8,10); return g; }),B); } });
    if (hp.last && o.last) o.last(M.kette(R,M.ort(168,34,0)));
    // Fächer: in Ruhe halb geneigt, in der Schreckstarre aufgerichtet wie ein Rad
    const P = M.kette(R,M.ort(-4,mix(7,16,stell),0),M.rz(-mix(.1,1.38,stell))), zit = i => zitter*.022*Math.sin(t*41+i*2.3)+.02*lebt*Math.sin(t*1.4+i*.7);
    if (st === 5){ const S = M.kette(P,M.ort(-10-62*Math.max(0,stell),-9,0)), p = {ohneSch:1,linie:0}; leg(T('s0',() => scheibeG(0)),S,{...p,flach:'#0c0618'}); leg(T('s1',() => scheibeG(1)),S,{...p,hell:.9,linie:1.4}); leg(T('s2',() => scheibeG(2)),M.kette(S,M.ort(0,-3,0),M.ry(.05*t*lebt)),{...p,hell:.7,linie:1.2}); }
    if (st === 3 || st === 4) (st === 3 ? [1,1.5,2] : [.8,1.2,1.6,2,2.4]).forEach((a,i) => { for (const s of [-1,1]) leg(T('sl'+st+(i&1),() => schlG(st === 3 ? 196 : 204,st === 4 && i&1 ? '#8a56cc' : '#6a3ab0',st === 4)),M.kette(P,M.ort(0,-6+i*.8,s*6),M.ry(-s*(a+.3*stell*(1-i/5)+zit(i+9)))),{ohneSch:1}); });
    for (let i=5;i>=0;i--) for (const s of [-1,1]) if (!(wund && s > 0 && (i === 1 || wund > 1 && i === 4))) leg(T('fl'+i,() => fluegG(F,i)),M.kette(P,M.ort(2,(5-i)*1.4*(stell > .3 ? 1 : .6),s*8),M.ry(-s*(1.25+i*.29+.3*stell*(1-i/7)+zit(i)))),{hell:.1+.25*Math.max(0,stell),ohneSch:1}); };
  TIER3D.schatten.akte = Object.keys(HALT);
})();

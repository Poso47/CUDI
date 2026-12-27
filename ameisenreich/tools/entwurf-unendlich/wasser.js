const WASSER = async k => {
  const w = UWELT.welt(4827); w.heim = [w.platz(0,0)]; const W = 1266, H = 585, R = mulberry32(77), rr = (a,b) => a+R()*(b-a), INK = '#2a1a14';
  const [c,x] = mkCv(W,H); let z = 2.1, cx, cy;
  const nass = (a,b) => w.nass(a,b,0) || w.md(a,b) < 0;
  // schmalste Stelle quer übers Wasser suchen
  const quer = (X,Y,max) => { let B = null; for (let q=0;q<220;q++){ const a = X+rr(-260,260), b = Y+rr(-260,260); if (!nass(a,b)) continue; for (let t=0;t<Math.PI;t+=.2){ let u = 0, v = 0; while (u < max && nass(a+Math.cos(t)*u,b+Math.sin(t)*u)) u += 2; while (v < max && nass(a-Math.cos(t)*v,b-Math.sin(t)*v)) v += 2; const l = u+v; if (u < max && v < max && l > 34 && l < 110 && (!B || Math.abs(l-60)+Math.abs(Math.sin(t))*40 < B.s)) B = {s:Math.abs(l-60)+Math.abs(Math.sin(t))*40,l,a:[a-Math.cos(t)*v,b-Math.sin(t)*v],b:[a+Math.cos(t)*u,b+Math.sin(t)*u],t}; } } return B; };
  const S = {}, ant = (a,b,t,sp,g = 1,f = 0,typ = 'worker') => { const set = S[sp+typ] || (S[sp+typ] = antSprites(SPECIES[sp].col,sp)), F = set[typ], fr = F[f%F.length], q = 26*ANT_VIS*SPECIES[sp].sz*g/fr.width; x.save(); x.translate(a,b); x.rotate(t); x.drawImage(fr,-fr.width*q/2,-fr.height*q/2,fr.width*q,fr.height*q); x.restore(); };
  const schatten = (a,b,t,r = 8,f = 'rgba(20,14,20,.28)') => { x.save(); x.translate(a+1.5,b+2.5); x.rotate(t); x.fillStyle = f; x.beginPath(); x.ellipse(0,0,r,r*.45,0,0,7); x.fill(); x.restore(); };
  const land = (a,b,t,sp,g,f) => { schatten(a,b,t); ant(a,b,t,sp,g,f); };
  const last = (a,b,t,f = '#e8b04a') => { const u = a+Math.cos(t)*13, v = b+Math.sin(t)*13; x.fillStyle = f; x.strokeStyle = INK; x.lineWidth = 1.2; x.fill(KW.zeug.rund(u,v,4.6,R,{n:6,q:.85,un:.2})); x.stroke(KW.zeug.rund(u,v,4.6,mulberry32(3),{n:6,q:.85,un:.2})); };
  const start = async (X,Y,Z) => { cx = X; cy = Y; z = Z; x.setTransform(1,0,0,1,0,0); const bw = W/z, bh = H/z, x0 = X-bw/2, y0 = Y-bh/2; x.setTransform(z,0,0,z,-x0*z,-y0*z); x.imageSmoothingQuality = 'high'; for (let j=Math.floor(y0/800);j<=Math.floor((y0+bh)/800);j++) for (let i=Math.floor(x0/800);i<=Math.floor((x0+bw)/800);i++){ const g = w.male(i,j); let q; do q = g.next(); while (!q.done); x.drawImage(q.value,i*800,j*800,801,801); } };
  const welle = (a,b,l,v = .7) => { x.strokeStyle = `rgba(240,250,252,${v})`; x.lineWidth = 1.5; x.beginPath(); x.moveTo(a-l,b+1); x.quadraticCurveTo(a-l*.5,b-4,a,b); x.quadraticCurveTo(a+l*.5,b+4,a+l,b-2); x.stroke(); };
  if (k === 'bruecke'){
    const q = quer(-320,-623,90); if (!q) return 'FEHL kein Fluss'; const mx = (q.a[0]+q.b[0])/2, my = (q.a[1]+q.b[1])/2; await start(mx,my,3.1);
    const dx = Math.cos(q.t), dy = Math.sin(q.t), L = q.l+26, bog = u => Math.sin(u*Math.PI)*7, P = (u,s) => [mx+dx*(u-.5)*L-dy*s, my+dy*(u-.5)*L+dx*s+bog(u)];
    x.strokeStyle = 'rgba(16,52,72,.4)'; x.lineWidth = 27; x.lineCap = 'round'; x.beginPath(); for (let u=.12;u<=.9;u+=.05){ const [a,b] = P(u,0); u < .13 ? x.moveTo(a+3,b+9) : x.lineTo(a+3,b+9); } x.stroke();
    const n = Math.round(L/8.5); for (const s of [-10,9,-4,4]) for (let i=0;i<n;i++){ const u = (i+(Math.abs(s) < 5 ? .5 : 0)+rr(-.15,.15))/(n-.5), [a,b] = P(u,s+rr(-1.6,1.6)); ant(a,b,q.t+(R() < .5 ? Math.PI : 0)+rr(-.38,.38),'eciton',.74,i*3); }
    for (const [u,d,l] of [[.12,0,0],[.38,1,1],[.62,0,0],[.86,1,1]]){ const [a,b] = P(u,d ? -3 : 4), t = q.t+(d ? Math.PI : 0); schatten(a,b,t,9,'rgba(20,10,8,.5)'); ant(a,b,t,'lasius',1.02,l*2+1); if (l) last(a,b,t); }
    const Q = [[-.2,-8,0],[-.34,10,1],[-.5,-4,0],[-.62,14,1],[1.18,6,0],[1.34,-12,1],[1.5,8,0],[1.66,-6,1]]; for (const [u,s,l] of Q){ const [a,b] = P(u,s), t = q.t+(l ? Math.PI : 0)+rr(-.2,.2); if (nass(a,b)) continue; land(a,b,t,'lasius',1.02,l*2); if (l) last(a,b,t); }
  }
  if (k === 'floss'){
    await start(143,1074,2.5); const X = 143, Y = 1074, rx = 62, ry = 43;
    x.fillStyle = 'rgba(10,34,58,.45)'; x.beginPath(); x.ellipse(X+5,Y+11,rx+9,ry+8,0,0,7); x.fill();
    for (let i=0;i<7;i++) welle(X-rx-26-i%3*13,Y-34+i*12,10,.65); x.strokeStyle = 'rgba(240,250,252,.8)'; x.lineWidth = 2; for (const [o,v] of [[13,.8],[23,.45]]){ x.strokeStyle = `rgba(240,250,252,${v})`; x.beginPath(); x.ellipse(X,Y,rx+o,ry+o*.8,0,-.9,.8); x.stroke(); }
    const P = []; for (let i=0;i<900 && P.length < 120;i++){ const t = R()*6.283, q = Math.sqrt(R()), a = X+Math.cos(t)*rx*q, b = Y+Math.sin(t)*ry*q*(1+.12*Math.sin(t*5)); if (P.every(o => Math.hypot(o[0]-a,o[1]-b) > 7.2)) P.push([a,b,q,t]); } P.sort((a,b) => b[2]-a[2]);
    for (const [a,b,q,t] of P) ant(a,b,q > .82 ? t+rr(-.5,.5) : R()*6.283,'solen',.95,R()*8|0);
    const br = (a,b) => { x.fillStyle = 'rgba(30,8,6,.45)'; x.beginPath(); x.ellipse(a+1,b+2.5,6,3.4,0,0,7); x.fill(); const f = KW.zeug.rund(a,b,5.2,mulberry32(a*7|0),{n:7,q:.7,un:.12}); x.fillStyle = '#fbf0d8'; x.fill(f); x.strokeStyle = INK; x.lineWidth = 1.2; x.stroke(f); };
    for (const [a,b] of [[-13,-9],[0,-14],[12,-7],[-19,3],[-6,-1],[7,3],[-10,10],[4,13],[18,5]]) br(X+a,Y+b); for (const [a,b,t] of [[-31,-8,.4],[29,-14,2.6],[30,15,3.6],[-28,17,-.5]]){ schatten(X+a,Y+b,t,9,'rgba(20,6,6,.5)'); ant(X+a,Y+b,t,'lasius',1.05,1); }
  }
  if (k === 'boot'){
    await start(300,75,2.6); const X = 268, Y = 92;
    const t = -.22; x.save(); x.translate(X,Y); x.rotate(t);
    const blatt = new Path2D('M-66 3C-46 -31 2 -37 44 -21C58 -16 70 -7 80 1C66 12 50 24 26 30C-10 38 -46 30 -66 3Z'); x.save(); x.translate(4,10); x.fillStyle = 'rgba(10,34,58,.45)'; x.fill(blatt); x.restore();
    x.fillStyle = '#6fae3c'; x.fill(blatt); x.save(); x.clip(blatt); x.fillStyle = '#4f8a30'; x.beginPath(); x.moveTo(-70,4); x.quadraticCurveTo(10,8,82,1); x.lineTo(80,50); x.lineTo(-70,50); x.fill(); x.strokeStyle = '#2f5a20'; x.lineWidth = 2; x.beginPath(); for (const [u,l] of [[-44,20],[-22,28],[1,30],[23,27],[45,18]]){ x.moveTo(u,5); x.quadraticCurveTo(u+7,5-l*.6,u+19,3-l); x.moveTo(u+5,5); x.quadraticCurveTo(u+12,5+l*.6,u+24,5+l); } x.stroke(); x.restore();
    x.strokeStyle = '#2f5a20'; x.lineWidth = 3.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(-84,-6); x.quadraticCurveTo(-60,4,0,5); x.quadraticCurveTo(48,5,76,1); x.stroke(); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(blatt);
    // aufgebogene Spitze fängt den Wind
    const seg = new Path2D('M40 -22C44 -50 60 -70 84 -74C74 -56 78 -28 81 1C78 12 62 22 46 25C58 10 56 -8 40 -22Z'); x.fillStyle = '#8cc850'; x.fill(seg); x.strokeStyle = INK; x.lineWidth = 3; x.stroke(seg); x.strokeStyle = '#4f8a30'; x.lineWidth = 2; x.beginPath(); x.moveTo(82,-71); x.quadraticCurveTo(62,-44,66,2); x.stroke();
    x.restore(); const A = (u,v,q,l,sp = 'oeco') => { const a = X+Math.cos(t)*u-Math.sin(t)*v, b = Y+Math.sin(t)*u+Math.cos(t)*v; schatten(a,b,t+q,9,'rgba(16,44,14,.5)'); ant(a,b,t+q,sp,1,l+1); if (l) last(a,b,t+q); };
    A(-44,-3,.1,0); A(-20,-15,.25,1,'lasius'); A(-16,15,-.15,0); A(9,-7,.05,1,'lasius'); A(14,15,.2,0); A(35,1,-.2,0);
    for (let i=0;i<6;i++) welle(X-92-i%2*16,Y+2+i*9,11,.7); x.strokeStyle = 'rgba(240,250,252,.8)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X+88,Y-6); x.quadraticCurveTo(X+72,Y+24,X+34,Y+32); x.stroke();
  }
  if (k === 'eis'){
    const q = quer(-320,-623,90); await start((q.a[0]+q.b[0])/2-30,(q.a[1]+q.b[1])/2,2.3); const x0 = cx-W/z/2, y0 = cy-H/z/2, img = x.getImageData(0,0,W,H), D = img.data, N = new Uint8Array(W*H);
    for (let j=0;j<H;j+=3) for (let i=0;i<W;i+=3){ const n = nass(x0+i/z,y0+j/z) ? 1 : 0; for (let v=0;v<3;v++) for (let u=0;u<3;u++) if (i+u < W && j+v < H) N[(j+v)*W+i+u] = n; }
    for (let i=0;i<W*H;i++){ const o = i*4, X = x0+i%W/z, Y = y0+(i/W|0)/z; if (N[i]){ const g = vnoise(X/46,Y/30,5) > .55; D[o] = g ? 226 : 190; D[o+1] = g ? 242 : 224; D[o+2] = g ? 250 : 240; } else { const l = (D[o]*.3+D[o+1]*.59+D[o+2]*.11)/255, dunkel = l < .24, s = dunkel ? .12 : .62+.2*(vnoise(X/22,Y/22,9) > .5 ? 1 : 0); const h = 190+l*90; D[o] += (Math.min(250,h)-D[o])*s; D[o+1] += (Math.min(252,h+6)-D[o+1])*s; D[o+2] += (Math.min(255,h+16)-D[o+2])*s; } } x.putImageData(img,0,0);
    x.strokeStyle = '#7fb4cc'; x.lineWidth = 1.6; x.lineJoin = 'round'; for (let i=0;i<260;i++){ let a = x0+R()*W/z, b = y0+R()*H/z; if (!nass(a,b) || R() < .72) continue; let t = R()*6.283; x.beginPath(); x.moveTo(a,b); for (let j=0;j<4;j++){ t += rr(-.8,.8); a += Math.cos(t)*9; b += Math.sin(t)*9; if (!nass(a,b)) break; x.lineTo(a,b); } x.stroke(); }
    const dx = Math.cos(q.t), dy = Math.sin(q.t), mx = (q.a[0]+q.b[0])/2, my = (q.a[1]+q.b[1])/2; for (const [u,s,d] of [[-104,6,0],[-78,-7,0],[-50,5,0],[-24,-5,0],[2,6,0],[27,-4,0],[54,5,0],[-90,-24,1],[-38,-25,1],[14,-22,1],[66,-20,1]]){ const a = mx+dx*u-dy*s, b = my+dy*u+dx*s, t = q.t+(d ? Math.PI : 0)+rr(-.15,.15); land(a,b,t,d ? 'lasius' : 'pogono',1.02,u&3); if (d) last(a,b,t); }
  }
  return c.toDataURL('image/png');
};

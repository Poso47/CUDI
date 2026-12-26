// ---------- Bewegte Tiere: Bauteile und Gelenkbewegungen aus Blender, zusammengesetzt für jede Art, Stufe, Mutation und Kreuzung ----------
const TPC = {}, tpFrei = c => { if (c) c.width = c.height = 0; };
const tpHex = c => [1,3,5].map(i => parseInt(c.length === 4 ? c[(i+1)/2]+c[(i+1)/2] : c.substr(i,2),16));
function tpTeil(n,col){   // ein Bauteil in Farbe: Schatten bleiben dunkel, Glanz bleibt hell. Die zuletzt gebrauchten 70 bleiben gemerkt
  const k = n+col; if (TPC[k]){ const c = TPC[k]; delete TPC[k]; return TPC[k] = c; } const alt = Object.keys(TPC); if (alt.length > 70) for (const q of alt.slice(0,20)) if (q !== 'kup') delete TPC[q]; const T = TEIL[n], im = IMG.teile; if (!T || !im) return null;
  const [c,x] = mkCv(T[2],T[3]); x.drawImage(im,T[0],T[1],T[2],T[3],0,0,T[2],T[3]); const d = x.getImageData(0,0,T[2],T[3]), p = d.data, f = tpHex(col), R = 192;
  for (let i=0;i<p.length;i+=4){ if (!p[i+3]) continue; const l = p[i]/R; for (let q=0;q<3;q++) p[i+q] = l <= 1 ? f[q]*l*(l+.18)/1.18*1.12 : f[q]+(255-f[q])*Math.min(1,(l-1)*2.6); }
  x.putImageData(d,0,0); return TPC[k] = c; }
function tpMal(x,n,a,b,sx,sy,col){ if (!IMG.teile) return false; if (!n) return true; const T = TEIL[n], c = tpTeil(n,col), k = sx/T[4], q = sy/T[4]; x.save(); x.translate(a,b); x.scale(k,q); x.drawImage(c,-T[5],-T[6]); x.restore(); return true; }
function tpKuppel(){   // Licht und Schatten einer gewölbten Chitinschale, wird auf jede Form gelegt
  if (TPC.kup) return TPC.kup; const T = TEIL.kuppel; if (!IMG.teile) return null; const [c,x] = mkCv(T[2],T[3]); x.drawImage(IMG.teile,T[0],T[1],T[2],T[3],0,0,T[2],T[3]); const d = x.getImageData(0,0,T[2],T[3]), p = d.data, n = T[2];
  for (let i=0;i<p.length;i+=4){ const X = (i/4%n)/n*2-1, Y = ((i/4/n)|0)/T[3]*2-1, r = Math.hypot(X,Y), l = p[i+3] > 200 ? p[i]/198 : .45, w = l > 1.04; p[i] = w ? 255 : 26; p[i+1] = w ? 248 : 8; p[i+2] = w ? 232 : 18; p[i+3] = r > .97 ? 120 : Math.min(235,w ? (l-1.04)*760 : (1-Math.min(1,l))*250+Math.max(0,r-.72)*230); }
  x.putImageData(d,0,0); return TPC.kup = c; }

const ZTINT = {5:'#f6f4ff',10:'#5ad0ff',11:'#8aff2a',12:'#2a1216',13:'#3a2a90',14:'#5ab0a0',15:'#ffd860'};
function tierTeile(sp,st){   // Teile einer Art, einmal gemalt. Zucht, Mutation und Kreuzung verändern dieselben Teile
  const L = biom(); if (isFT(sp)) return FNZ.kit(sp.slice(1),st); if (!isG(sp)) return L.F5.teile(sp,st-1);
  const g = SPECIES[sp].zu; return tierZucht(L,g,st); }
function tierZucht(L,g,st){
  const t = {...(g.b ? L.CH.C1.teile(() => L.CH.chim(zuOpt(L,g,st))) : L.F5.teile(g.a,st-1))}, alle = f => { for (const k of ['unter','wings','arme','koerper','kiefer','sicheln']) if (t[k]) t[k] = f(t[k]); };
  if (g.f >= 0){ const al = g.b ? .2 : .34; alle(c => zbHaut(c,zbVoll(ZTON[g.f]),al)); t.leg = hexM(t.leg,ZTON[g.f],al); if (t.fuehler) t.fuehler = hexM(t.fuehler,ZTON[g.f],al); }
  if (g.m >= 0){ if (g.m === 9){ t.wings = zuMutBild(mkCv(ZB_N,ZB_N)[0],9,st); t.wOx = 1; } else if (g.m === 6) t.gr = 1+.02*st; else if (g.m === 7) t.gr = .66; else t.koerper = zuMutBild(t.koerper,g.m,st);
    if (ZTINT[g.m]){ t.leg = hexM(t.leg,ZTINT[g.m],.55); if (t.fuehler) t.fuehler = hexM(t.fuehler,ZTINT[g.m],.55); } }
  return t; }

const TW = {F:224, vor:1.25, max:64, set:{}, jobs:[], n:0, plan:[]};   // F = Bildkante, vor = Platz für Sprünge und Bisse, max und n = Speicher in MB, plan = Arten, die als Nächstes auftreten
if (navigator.deviceMemory && navigator.deviceMemory <= 3){ TW.F = 160; TW.max = 36; } else if (navigator.deviceMemory >= 8) TW.max = 110;
function twBein(x,h,k,f,r,w,t,dorn){   // Schenkel, Schiene und Fuß zwischen den Gelenkpunkten
  const seg = (n,a,b,lw,l0) => { const T = TEIL[n], c = tpTeil(n,t.leg), l = Math.hypot(b[0]-a[0],b[1]-a[1]); x.save(); x.translate(a[0],a[1]); x.rotate(Math.atan2(b[1]-a[1],b[0]-a[0])); x.scale(Math.max(6,l)/l0/T[4],lw/T[4]); x.drawImage(c,-T[5],-T[6]); x.restore(); };
  x.save(); x.translate(f[0],f[1]); x.rotate(r); const T = TEIL.fuss, s = 66*Math.max(.8,w)/T[4]; x.scale(s,s); x.drawImage(tpTeil('fuss',t.leg),-T[5],-T[6]); x.restore();
  seg(dorn ? 'dornbein' : 'schiene',k,f,74*w,1); seg('schenkel',h,k,68*w,1); }
// Sichtbare Verletzungen, je schwerer, desto mehr fehlt. '#1' = ein Fühler und ein Bein ab, '#2' = beide Fühler, drei Beine und ein Stück Hinterleib, '#3' = nur noch zwei Beine, ein Kiefer, der halbe Hinterleib weg. 'm' am Ende = andere Körperseite. Mit den Wunden werden sie langsamer (wundTempo)
let WUNDEN = true;   // Ja des Nutzers 26.12., Bild vorlagen/verletzung/verletzung.jpg. Heilt das Tier, wachsen Beine und Fühler nach
// Blutspur: flache Tropfen hinter Verletzten, draußen in Weltmaßen, im Nest in Blöcken. Höchstens 160, nach 14 Sekunden weg
let BLUT = {g:null, l:[]};
function blutSpur(a,x,y,innen,len){ const v = wundStufe(a); if (!v) return; const d = Math.hypot(x-(a.blX ?? -1e9),y-(a.blY ?? -1e9)), ab = len*[0,1.5,.7,.36][v]; if (a.blN === innen && d < ab) return; const neu = a.blN !== innen || d > len*6; a.blX = x; a.blY = y; a.blN = innen; if (neu) return;
  if (BLUT.g !== G) BLUT = {g:G, l:[]}; const s = Math.random(); BLUT.l.push({x:x+(s-.5)*len*.3, y:y+(Math.random()-.5)*len*.26, r:len*(.022+.02*v*Math.random()+.012*v), t:G.t, w:s*3, n:innen}); if (BLUT.l.length > 160) BLUT.l.shift(); }
function blutMal(innen,ox,oy,k){ if (BLUT.g !== G || !BLUT.l.length) return; const t = G.t; if (t-BLUT.l[0].t > 14) BLUT.l = BLUT.l.filter(b => t-b.t < 14); ctx.fillStyle = '#6d0f12'; ctx.beginPath(); for (const b of BLUT.l) if (b.n === innen){ const q = Math.min(1,(14-(t-b.t))/4)*k*b.r, X = ox+b.x*k, Y = oy+b.y*k; ctx.moveTo(X+q*1.3,Y); ctx.ellipse(X,Y,q*1.3,q,b.w,0,6.283); if (b.w > 1.9){ ctx.moveTo(X+q*2.8,Y+q); ctx.arc(X+q*2.4,Y+q,q*.42,0,6.283); } } ctx.fill(); }
const wundStufe = a => !WUNDEN || !(a.maxHp > 0) || a.dead || a.hp <= 0 ? 0 : a.hp < a.maxHp*.3 ? 3 : a.hp < a.maxHp*.52 ? 2 : a.hp < a.maxHp*.76 ? 1 : 0, wundTempo = a => [1,.88,.7,.48][wundStufe(a)];
const BEINAB = [1,4,3,0], WCOL = ['#2a0606','#a3161a','#f0a070'];   // Reihenfolge der verlorenen Beine, übrig bleiben zwei über Kreuz
function twHeck(t){ if (t.heck) return t.heck; const c = t.koerper, s = c.width/t.U, d = c.getContext('2d').getImageData(0,0,c.width,c.height).data, e = Math.min(c.width,Math.round((t.ox+t.cut[0]*t.sk)*s)); let a = -1, o = c.height, u = 0; for (let i=0;i<e;i+=2) for (let k=0;k<c.height;k+=2) if (d[(k*c.width+i)*4+3] > 90){ if (a < 0) a = i; if (k < o) o = k; if (k > u) u = k; }
  const v = Math.round(a+(e-a)*.5); let w = c.height>>1; for (let k=w;k<c.height;k++) if (d[(k*c.width+v)*4+3] > 90) w = k;
  return t.heck = [(a/s-t.ox)/t.sk, (o/s-t.U/2)/t.sk, (u/s-t.U/2)/t.sk, (w/s-t.U/2)/t.sk]; }   // Ende, linke und rechte Kante des Hinterleibs
function twBiss(x,K){   // herausgebissenes Stück: gezackte Bissspuren, dahinter Fleisch, unten dunkler Schatten. Die Zacken sind unregelmäßig, aber immer gleich
  const weg = (q,dx,dy) => { x.beginPath(); K.forEach(([a,b,r],n) => { const z = 15+n*2; for (let i=0;i<=z;i++){ const t = i/z*6.283, u = Math.sin(i*12.9+n*78.2)*43758.5, f = u-Math.floor(u), R = r*q*(i%2 ? .8+f*.1 : 1+f*.16), X = a+dx+Math.cos(t)*R, Y = b+dy+Math.sin(t)*R; if (i) x.lineTo(X,Y); else x.moveTo(X,Y); } }); };
  const s = K[0][2]; x.save(); x.lineJoin = 'round'; x.globalCompositeOperation = 'source-atop'; for (const [q,dx,dy,c] of [[1.36,0,0,WCOL[0]],[1.22,s*.03,0,WCOL[1]],[1.06,s*.05,-s*.09,WCOL[2]]]){ x.fillStyle = c; weg(q,dx,dy); x.fill(); } x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; weg(1,0,0); x.fill(); x.restore(); }
const twOhne = akt => akt.split('#')[0];
function twStumpf(x,a,b,w,col){ x.fillStyle = '#1a0a08'; x.beginPath(); x.arc(a,b,w,0,6.283); x.fill(); x.fillStyle = WCOL[1]; x.beginPath(); x.arc(a,b,w*.72,0,6.283); x.fill(); x.fillStyle = WCOL[2]; x.beginPath(); x.arc(a,b,w*.36,0,6.283); x.fill(); }
function twMal(x,t,akt0,i){   // ein Bild einer Bewegung, Mitte = Bildmitte, Einheit = Zeichnung
  if (t.mal) return t.mal(x,akt0.split('#')[0],i/RIG[akt0.split('#')[0]].length);   // Raupe: eigener Körper ohne Beine
  const [akt,vz] = akt0.split('#'), wund = parseInt(vz) || 0, ab = BEINAB.slice(0,[0,1,3,4][wund]);
  const A = RIG[akt], z = A[i%A.length], kam = akt === 'kampf', bi = akt === 'biss' || kam && RIG.kph >= 0, fg = akt === 'flug' || kam && !!RIG.kfl, ph = kam ? Math.max(0,RIG.kph) : i/A.length, W = v => v/100, ox = t.ox, U = t.U, sk = t.sk, dreh = z[3]/100, bauch = dreh < 0, ameise = t.legs === 'ameise', dick = ameise ? t.dick : t.legs === 'dick' ? 1.12 : .8, HO = 8;
  x.translate(ox-U/2,0); x.scale(sk,sk);
  const beine = () => { x.save(); if (t.lb !== 1) x.scale(1,t.lb); for (let j=0;j<6;j++){ const q = 15+j*7, P = (a) => [z[q+a]+HO,z[q+a+1]], e = j&1 ? 1 : -1; let h = P(0), k = P(2), f = P(4), r = W(z[q+6]);
      if (ab.includes(j)){ const m = [h[0]+(k[0]-h[0])*.62,h[1]+(k[1]-h[1])*.62], T = TEIL.schenkel; x.save(); x.translate(h[0],h[1]); x.rotate(Math.atan2(m[1]-h[1],m[0]-h[0])); x.scale(Math.hypot(m[0]-h[0],m[1]-h[1])/T[4],62*dick/T[4]); x.drawImage(tpTeil('schenkel',t.leg),-T[5],-T[6]); x.restore(); twStumpf(x,m[0],m[1],8.5*dick); continue; }
      if (t.legs === 'sprung' && j >= 4){ const R0 = RIG.ruhe[0], dx = z[q+4]-R0[q+4], dy = (z[q+5]-R0[q+5]); if (akt === 'tot' && ph > .3){ f = [-70,e*40]; k = [-104,e*74]; } else if (fg){ f = [-206,e*52]; k = [-120,e*46]; } else { f = [-190+dx,e*140+dy]; k = [-112+dx*.55,e*94]; } h = [-4,e*18]; twBein(x,h,k,f,Math.PI-e*.3,1.25,t,1); continue; }
      twBein(x,h,k,f,r,dick,t,dick > 1); } x.restore(); };
  const stueck = (c,a,b,y0,y1) => { const s = c.width/U, X = v => ox+v*sk, l = Math.max(0,X(a)*s), r = Math.min(c.width,X(b)*s), o = Math.max(0,(U/2+y0*sk)*s), u = Math.min(c.height,(U/2+y1*sk)*s); if (r-l > 1 && u-o > 1) x.drawImage(c,l,o,r-l,u-o,(l/s-ox)/sk,(o/s-U/2)/sk,(r-l)/s/sk,(u-o)/s/sk); };
  const um = (px,py,w,sx,sy,f) => { x.save(); x.translate(px,py); x.rotate(w); x.scale(sx,sy); x.translate(-px,-py); f(); x.restore(); };
  const [c0,c1,c2] = t.cut, B = 999, hin = f => um(c0,0,W(z[7]),Math.cos(W(z[8]))*(.5+z[9]/200),z[9]/100,f), kopf = f => um(c1,0,W(z[5]),Math.cos(W(z[6])),1,f), kie = W(z[10])-.12;
  const lage = f => { x.save(); x.translate(z[0]+HO,z[1]); x.rotate(W(z[2])); const g = z[4]/100; x.scale(g,g*(bauch ? -1 : 1)*Math.max(.42,Math.abs(dreh))); x.translate(-HO,0); f(); x.restore(); };
  if (!bauch) beine();
  lage(() => {
    if (t.unter){ hin(() => stueck(t.unter,-B,c0+2,-B,B)); stueck(t.unter,c0-2,B,-B,B); }
    const fl = () => { if (!t.wings) return; const s = fg ? [1,.62,.2,.42,.8,1][i%6] : bi ? .8+.2*Math.cos(ph*12.57) : akt === 'ruhe' ? 1-.05*Math.max(0,Math.sin(ph*12.57)) : 1, w = fg ? [.5,.38,.2,.3,.44,.5][i%6] : bi ? .16*Math.sin(ph*Math.PI) : .03*Math.sin(ph*6.28); if (fg) x.globalAlpha = .82; for (const e of [1,-1]) um(18,e*10,-e*w,1,s,() => stueck(t.wings,-B,B,e > 0 ? 0 : -B,e > 0 ? B : 0)); x.globalAlpha = 1; };
    if (!t.wingTop) fl();
    if (t.kiefer) kopf(() => { for (const e of wund > 2 ? [1] : [1,-1]) um(136,e*20,e*kie,1,1,() => { stueck(t.kiefer,c1,B,e > 0 ? 0 : -B,e > 0 ? B : 0); if (t.sicheln) stueck(t.sicheln,c1,B,e > 0 ? 0 : -B,e > 0 ? B : 0); }); });
    if (t.arme){ const s = bi ? Math.sin(Math.min(1,ph*1.9)*Math.PI) : 0, w = bi ? .55*Math.sin(ph*6.28) : akt === 'ruhe' ? .1*Math.sin(ph*6.28) : .05*Math.sin(ph*6.28); for (const e of [1,-1]) um(80,e*14,e*w,1+.22*s,1,() => stueck(t.arme,40,B,e > 0 ? 0 : -B,e > 0 ? B : 0)); }
    hin(() => { if (t.schw){ stueck(t.koerper,t.schw,c0+3,-B,B); for (const e of [1,-1]) um(t.schw,e*12,-e*(bi ? .4*Math.sin(ph*Math.PI) : .06*Math.sin(ph*6.28)),1,1,() => stueck(t.koerper,-B,t.schw+2,e > 0 ? 0 : -B,e > 0 ? B : 0)); } else stueck(t.koerper,-B,c0+3,-B,B); });
    if (wund > 1) hin(() => { const [a,o,u,w] = twHeck(t), l = c0-a, h = (u-o)/2, m = (o+u)/2; twBiss(x,wund > 2 ? [[a-l*.02,m-h*.55,l*.36],[a+l*.02,m+h*.1,l*.36],[a+l*.06,m+h*.8,l*.34],[a+l*.42,m+h*1.02,l*.17]] : [[a+l*.45,w+2,Math.min(l*.24,(w-m)*.95)],[a+l*.66,w+4,Math.min(l*.16,(w-m)*.6)]]); });
    if (t.wingTop) fl();
    stueck(t.koerper,c0-1,c1+3,-B,B);
    kopf(() => { if (t.fuehler) for (const [j,e] of [[0,-1],[1,1]]){ const T = TEIL.schaft, G = TEIL.geissel, rh = akt === 'ruhe' ? .3 : 1, ma = e*98, mb = -e*80, a = ma+(z[11+j*2]-ma)*rh, b = mb+(z[12+j*2]-mb)*rh; x.save(); x.translate(112,e*20); x.rotate(W(a)); const s = 62/T[4]; x.save(); x.scale(s,s*1.25); x.drawImage(tpTeil('schaft',t.fuehler),-T[5],-T[6]); x.restore(); if (wund > (e < 0 ? 0 : 1)){ twStumpf(x,30,0,6); x.restore(); continue; }
      x.translate(56,0); x.rotate(W(b)); x.scale(60/G[4],e*76/G[4]); x.drawImage(tpTeil('geissel',t.fuehler),-G[5],-G[6]); x.restore(); }
      const hx = c2 || B; stueck(t.koerper,c1,hx,-B,B); if (c2) for (const e of [1,-1]) um(c2-6,e*14,e*(kie*.45+(ameise ? 0 : W(z[14]+70)*.12)),1,1,() => stueck(t.koerper,c2-1,B,e > 0 ? 0 : -B,e > 0 ? B : 0)); });
    if (bauch){ x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(24,10,6,.42)'; x.fillRect(-280,-260,560,520); x.globalCompositeOperation = 'source-over'; } });
  if (bauch) beine(); }
const twTeile = {};
function twT(sp,st){ const k = sp+'.'+st; let t = twTeile[k]; delete twTeile[k]; if (!t){ const n = Object.keys(twTeile); if (n.length > 9) delete twTeile[n[0]]; try { t = tierTeile(sp,st); } catch(e){ t = {aus:1}; DBG.errors.push({t:0,msg:'Tier '+k+': '+e.message}); } } twTeile[k] = t; return t.aus ? null : t; }   // die zehn zuletzt gebrauchten Baukästen
function twRahmen(x,t,F,r = [0,0]){ const s = F/(t.U*TW.vor)*(t.gr || 1); x.setTransform(s,0,0,s,F/2-Math.round(F*r[0]),F/2-Math.round(F*r[1])); x.imageSmoothingQuality = 'high'; }
const twAn = sp => !!(IMG.teile && biom() && (isFT(sp) || SPECIES[sp] && (isG(sp) || LIB.F5.ANT[sp] || LIB.F5.TIER[sp])));
function twSatz(sp,st,akt,gr = 1){ const k = sp+'.'+st+'.'+akt+(gr > 1 ? '.g' : ''); let s = TW.set[k]; if (!s){ s = TW.set[k] = {k,sp,st,akt,gr,n:RIG[twOhne(akt)].length,b:[],fertig:0,t:0}; TW.jobs.push(s); } s.t = performance.now(); return s; }   // b = ein kleines Bild je Schritt (ein großer Streifen wäre beim Zeichnen viel teurer), gr 2 = doppelt so scharf, nur für Bosse
function twRand(t,akt,n){   // wie viel vom Rahmen braucht diese Bewegung? Klein vorgezeichnet und nachgemessen, spart zwei Drittel Speicher
  const N = 72; if (!TW.mess){ const c = document.createElement('canvas'); c.width = c.height = N; TW.mess = c.getContext('2d',{willReadFrequently:true}); } const x = TW.mess; x.setTransform(1,0,0,1,0,0); x.globalAlpha = 1; x.clearRect(0,0,N,N);
  for (let k=0;k<6;k++){ x.save(); twRahmen(x,t,N); twMal(x,t,akt,Math.min(n-1,Math.round(k*(n-1)/5))); x.restore(); } x.setTransform(1,0,0,1,0,0); const p = x.getImageData(0,0,N,N).data; let a = N, b = N, c = 0, d = 0;
  for (let i=0;i<N*N;i++) if (p[i*4+3] > 6){ const u = i%N, v = (i/N)|0; if (u < a) a = u; if (u > c) c = u; if (v < b) b = v; if (v > d) d = v; } if (c < a) return [0,0,1,1]; return [Math.max(0,a-3)/N,Math.max(0,b-3)/N,Math.min(N,c+4)/N,Math.min(N,d+4)/N]; }
function twBild(s,i){ if (s.b[i]) return; const t = twT(s.sp,s.st); if (!t){ s.aus = 1; return; } const F = TW.F*s.gr; if (!s.fertig){ s.r = twRand(t,s.akt,s.n); s.mb = s.n*F*F*4*(s.r[2]-s.r[0])*(s.r[3]-s.r[1])/1048576; TW.n += s.mb; twPlatz(s); }
  const [c,x] = hilfCv('tier',F*(s.r[2]-s.r[0]),F*(s.r[3]-s.r[1])); twRahmen(x,t,F,s.r); twMal(x,t,s.akt,i); s.b[i] = randUm(c,F*.0125); s.fertig++; }
function twPlatz(neu){ while (TW.n > TW.max){ let a = null; for (const k in TW.set){ const s = TW.set[k]; if (s.fertig && s !== neu && (!a || s.t < a.t)) a = s; } if (!a || a.t > performance.now()-1500) break; TW.n -= a.mb; a.b.forEach(tpFrei); delete TW.set[a.k]; } }
function twTick(ms = 4){   // höchstens 4 ms je Durchgang: erst ein Bild von jeder Bewegung, dann vier, dann der Rest, zuletzt was bald gebraucht wird
  if (TW.g !== G){ TW.g = G; TW.plan = []; const c = G && !G.demo && G.colonies.find(c => c.rev); if (c){ const S = G.cfg.story || {}, T = feindSt(insT()); TW.plan = [...c.rev.deck.map(sp => [sp,stOf(c,sp)]), ...[...new Set([...(S.waves || []).map(w => w.k),...(S.nests || [])])].filter(k => FEINDTIER[k]).map(k => [FEINDTIER[k],T])]; } }
  if (!TW.jobs.length){ if (TW.plan.length && G && !G.demo){ const [sp,st] = TW.plan.shift(); if (twAn(sp) && !TW.set[sp+'.'+st+'.lauf'] && TW.n < TW.max*.8) twSatz(sp,st,'lauf'); } return; }
  const t = performance.now(); do { TW.jobs = TW.jobs.filter(s => TW.set[s.k] === s && !s.aus && s.fertig < s.n); let s = null, w = 9; for (const j of TW.jobs){ const v = ms > 4 ? j.fertig ? 0 : 1 : !j.fertig ? 0 : j.fertig < 4 ? 1 : 2; if (v < w){ w = v; s = j; } } if (!s) break;
    let i = 0; if (s.fertig){ const d = Math.max(1,s.n >> 2); i = [0,2,1,3].map(q => q*d).find(q => q < s.n && !s.b[q]); if (i === undefined){ i = 0; while (s.b[i]) i++; } } twBild(s,i); } while (performance.now()-t < ms); }
function twErsatz(sp,st,akt){ const S = TW.set; for (const k of [sp+'.'+st+'.lauf',sp+'.'+st+'.ruhe',sp+'.'+(st-1)+'.'+akt,sp+'.'+(st-1)+'.lauf',sp+'.'+(st-1)+'.ruhe']){ const s = S[k]; if (s && s.fertig) return s; } return null; }   // bis das erste Bild da ist: nächstliegende Bewegung derselben Art
function twZeig(sp,st,akt,ph,x,y,an,w,X = ctx,gr = 1){ let kipp = 1; if (akt.endsWith('m') && akt.includes('#')){ akt = akt.slice(0,-1); kipp = -1; }   // w = Bildbreite der Zeichnung ohne Rand. false = diese Art lässt sich nicht zeichnen
  let s = twSatz(sp,st,akt,gr); if (s.aus) return false; const eins = twOhne(akt) === 'biss' || akt === 'tot'; let fest = false; if (!s.fertig){ s = twErsatz(sp,st,akt); if (!s) return true; fest = eins; }
  let i = fest ? 0 : eins ? Math.min(s.n-1,Math.max(0,ph)*s.n|0) : (((ph%1)+1)%1*s.n)|0; if (!s.b[i]) for (let d=1;d<s.n;d++){ if (s.b[(i+d)%s.n]){ i = (i+d)%s.n; break; } if (s.b[(i-d+s.n)%s.n]){ i = (i-d+s.n)%s.n; break; } }
  const q = w*TW.vor; X.save(); X.translate(x,y); X.rotate(an); if (kipp < 0) X.scale(1,-1); X.drawImage(s.b[i],q*(s.r[0]-.5),q*(s.r[1]-.5),q*(s.r[2]-s.r[0]),q*(s.r[3]-s.r[1])); X.restore(); return true; }
function tierBild(sp,st,px = 460,g){   // stehendes Bild für Karten und Listen, gleiches Tier wie im Spiel
  if (!IMG.teile || !biom() || !g && !twAn(sp)) return null; try { const t = g ? tierZucht(LIB,g,st) : twT(sp,st); if (!t) return null; const [c,x] = mkCv(px,px); const s = px/t.U*(t.gr || 1); x.setTransform(s,0,0,s,px/2,px/2); x.imageSmoothingQuality = 'high'; twMal(x,t,'ruhe',0); return randUm(c,px*.009); } catch(e){ return null; } }
// Ganzes Tier samt Fühlern, Kopf nach oben, genau in der Mitte: für Karten und Listen. tierMass = [Mitte längs, Mitte quer, Länge, Breite] in Zeichnungsbreiten, in Ruhe gemessen
const TMASS = {};
function tierMass(sp,st){ const k = sp+'.'+st; if (TMASS[k]) return TMASS[k]; const t = twAn(sp) && twT(sp,st); if (!t) return null; const r = twRand(t,'ruhe',RIG.ruhe.length), v = TW.vor, p = 6/72; return TMASS[k] = [((r[0]+r[2])/2-.5)*v,((r[1]+r[3])/2-.5)*v,(r[2]-r[0]-p)*v,(r[3]-r[1]-p)*v]; }
const tierPass = (sp,st,px) => { const m = tierMass(sp,st) || [0,0,1,1], w = px*Math.min(1.25,.95/Math.max(m[2],m[3],.1)); return [w, px/2-m[1]*w, px/2+m[0]*w]; };   // Breite, x und y der Zeichnungsmitte im Feld px × px
function tierKarte(sp,st,px){   // stehendes, eingepasstes Bild
  if (!IMG.teile || !twAn(sp)) return null; const t = twT(sp,st); if (!t) return null; const [w,X,Y] = tierPass(sp,st,px), [c,x] = mkCv(px,px), s = w/t.U*(t.gr || 1); x.translate(X,Y); x.rotate(-Math.PI/2); x.scale(s,s); x.imageSmoothingQuality = 'high'; twMal(x,t,'ruhe',0); return randUm(c,px*.009); }
// Fertig gerenderte Blender-Streifen: Marienkäfer und Wolfsspinne
const STREIF = {ladybug:'marien', spider:'wolf'};
const STRB = {};
function streifBild(n,i){ const k = n+i; if (STRB[k]) return STRB[k]; const im = IMG[n], F = im.height, K = Math.min(F,TW.F < 200 ? 280 : F), [c,x] = mkCv(K,K); x.imageSmoothingQuality = 'high'; x.drawImage(im,i*F,0,F,F,0,0,K,K); return STRB[k] = c; }
function twStreif(n,akt,ph,x,y,an,w,X = ctx){ akt = twOhne(akt); const q = IMG[n+'_'+akt] ? n+'_'+akt : n+'_lauf', im = IMG[q]; if (!im) return false; const z = im.width/im.height|0, i = akt === 'biss' || akt === 'tot' ? Math.min(z-1,Math.max(0,ph)*z|0) : (((ph%1)+1)%1*z)|0; X.save(); X.translate(x,y); X.rotate(an); X.drawImage(streifBild(q,i),-w/2,-w/2,w,w); X.restore(); return true; }
const FNTIER_K = ['toten','mist','grille','zikade','raupe','libelle','raub'];   // gibt es nur als Feinde, Zeichnung in 05m-feindnestbild.js
// Gegner: dieselben Tiere wie die zähmbaren, die Panzerstufe ist die sichtbare Stufe
const FEINDTIER = {firebug:'z0', termite:'t0', roach:'s0', earwig:'o0', locust:'h0', wasp:'w0', bombard:'b0', mantis:'m0', ironclad:'k4', stag:'g2', lauf:'k1', ...Object.fromEntries(FNTIER_K.map(k => [k,'_'+k]))};
const feindSt = T => Math.max(1,Math.min(5,(T|0)+1));
function twFeind(k,T,akt,ph,x,y,an,len,X = ctx){ if (STREIF[k]) return twStreif(STREIF[k],akt,ph,x,y,an,len*(k === 'spider' ? 1.5 : 2),X); const sp = FEINDTIER[k]; return !!sp && twAn(sp) && twZeig(sp,feindSt(T),akt,ph,x,y,an,len*1.5,X); }   // len = Körperlänge
function feindBild(k,T,px = 220){ if (STREIF[k]){ const im = IMG[STREIF[k]+'_lauf']; if (!im) return null; const [c,x] = mkCv(px,px), F = im.height; x.drawImage(im,F*.16,F*.16,F*.68,F*.68,0,0,px,px); return c; } const sp = FEINDTIER[k]; return sp && twAn(sp) ? tierBild(sp,feindSt(T),px) : null; }
// Tote im Nest: kippen um, bleiben kurz liegen und verblassen (nur Anzeige)
function leiche(c,o,ref = o){ const g = G; if (!g || g.demo || c !== g.colonies[0] || !o.inn) return; const L = g.leich || (g.leich = []); L.push(kLiegt({i:o.inn.i, sp:o.sp, st:o.sp ? stOf(c,o.sp) : 0, k:o.k, T:o.T, nx:o.nx || 0, ny:o.ny || 0, an:o.na ?? 0, king:o.king, t:g.t},ref)); if (L.length > 40) L.shift(); }
function leichen(L){ const g = G, D = g.leich; if (!D) return; const {ts} = L; for (let i=D.length-1;i>=0;i--){ const d = D[i]; if (d.sig && d.sig.aus && d.t > g.t) d.t = g.t; const u = g.t-d.t; if (u < 0 && u > -8) continue; if (d.sig) kNachSig(d,true); if (u > 7 || u < 0 || d.weg){ D.splice(i,1); continue; } const p = tileC(L,d.i), x = p.x+d.nx*ts, y = p.y+d.ny*ts, X = d.k && INV_X[d.k] && INV_X[d.k].sp; ctx.globalAlpha = Math.min(1,(7-u)/2); if (d.sp || X){ const sp = d.sp || X; if (twAn(sp)) twZeig(sp,d.st || 1,'tot',u/.9,x,y,d.an,antLen(sp)*ts*ART_K); } else if (!(d.king && kingBild(kingOf(gbL(),g.colonies[0].rev),x,y,d.an,ts*2.5,0,'tot',u/.9))) twFeind(d.k,d.T,'tot',u/.9,x,y,d.an,d.king ? ts*1.9 : nestLen(d.k,d.T,ts)); } ctx.globalAlpha = 1; }
const nestLen = (k,T,ts) => k === 'spider' ? ts*3.7 : Math.min(ts*1.25,bugSz(k,T)*ts/16);
// Bewegt sich ein Tier draußen gerade? Aus der Zeichnung selbst, ohne in die Rechnung einzugreifen
// Dabei entsteht die Laufphase aus dem wirklich zurückgelegten Weg: die Füße rutschen nicht. w = Bildbreite in derselben Einheit wie x und y
const SCHRITT = {ameise:.254, tier:.3, marien:.12, wolf:.194};
function twGeht(a,x = a.x,y = a.y,w = 40,art = 'ameise'){ const t = G.t; if (a.zx !== undefined){ const d = Math.hypot(x-a.zx,y-a.zy); if (d > w*.0004 && d < w*3){ a.zt = t; a.zp = ((a.zp ?? (a.no || 0)*.37)+Math.min(.1,d/(w*SCHRITT[art])))%1; } } a.zx = x; a.zy = y; return t-(a.zt ?? -9) < .2; }
// Treffer: Funken fliegen auseinander, Säure spritzt in Tropfen. u = 0 bis 1
function bissFx(x,y,an,u,s,saeure){ if (u < 0 || u > 1) return; ctx.save(); ctx.translate(x,y); ctx.rotate(an); ctx.globalAlpha *= 1-u*u; ctx.lineCap = 'round';
  if (saeure) for (let i=0;i<6;i++){ const w = (i-2.5)*.27+(i&1 ? .1 : -.06), d = s*(.12+u*(.75+.3*((i*7)%3)/2)), r = s*(.085-.02*(i%3))*(1-u*.35); ctx.lineWidth = Math.max(.6,r*.45); oval(ctx,Math.cos(w)*d,Math.sin(w)*d,r*1.25,r,w,'#dcff6a','#4f6f10'); }
  else for (const [f,b] of [['rgba(60,24,8,.55)',.16],['#fff3cc',.075]]) for (let i=0;i<7;i++){ const w = i*.898+.3, l = i&1 ? .75 : 1; ctx.strokeStyle = f; ctx.lineWidth = Math.max(.8,s*b*(1-u*.6)); ctx.beginPath(); ctx.moveTo(Math.cos(w)*s*(.14+u*.42)*l,Math.sin(w)*s*(.14+u*.42)*l); ctx.lineTo(Math.cos(w)*s*(.3+u*.5)*l,Math.sin(w)*s*(.3+u*.5)*l); ctx.stroke(); }
  ctx.restore(); }
// Welche Bewegung gerade passt. w = arbeitet mit den Kiefern
function twAkt(a,geht,w,last){ const r = twAkt0(a,geht,w,last), v = wundStufe(a); if (v) r[0] += '#'+v+((a.wS ??= Math.random() < .5) ? 'm' : ''); return r; }
function twAkt0(a,geht,w,last){ const t = G.t, bt = Math.max(a.bisT ?? -9,a.hitA ?? -9); if (t-bt < .6 && t >= bt) return ['biss',(t-bt)/.6]; { const q = tuT(a); if (q >= 0 && q < 1) return ['grab',q*.5+(a.no || 0)*.13]; } if (w) return ['grab',performance.now()/700+(a.no || 0)*.13]; if (geht) return [last ? 'trag' : 'lauf',a.zp || 0]; return ['ruhe',performance.now()/3600+(a.no || 0)*.271]; }

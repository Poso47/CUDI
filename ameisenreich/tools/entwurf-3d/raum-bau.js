// Gemeinsames Werkzeug für alle Reviere nach „Bauregel 3D-Revier“ (LEITFADEN.md): Belegung, Wege, Randstücke. Die Räume selbst haben nichts gemeinsam
window.BAU3D = (() => {
  const {V,M,neu,kugel,rohr,stein,gitter,dazu,fest,laden,glatt} = D3, TAU = Math.PI*2, kl = (x,a,b) => Math.min(b,Math.max(a,x)), wei = (a,b,x) => { x = kl((x-a)/(b-a),0,1); return x*x*(3-2*x); }, mix = (a,b,u) => a+(b-a)*u, puls = (a,b,c,d,x) => wei(a,b,x)*(1-wei(c,d,x)), zz = (i,s = 1) => { const v = Math.sin(i*127.1+s*311.7)*43758.5453; return v-Math.floor(v); };
  const leg = (h,m,Mx,o) => { const e = {m,M:Mx || M.ein(),...h.TON,linie:1.5,zwei:1,matt:1,...o}; h.D.push(e); return e; };
  const leb = (h,k,g,o,Mx) => { h.speicher[k] = laden(fest(g,0),h.speicher[k]); return leg(h,h.speicher[k],Mx,o); };
  // jeder Raum hat eigene Namen für seine Teile
  const teil = vor => (h,k,f) => h.teil(vor+k,() => laden(fest(f(),0)));
  const START = 3.4, DAUER = 3.7, kp = (t,o = 0) => (t-20-START-o)/DAUER;
  const mat = (P,f,n = [0,1,0]) => { f = V.norm(f); const s = V.norm(V.cross(f,n)), n2 = V.cross(s,f); return [...f,0,...n2,0,...s,0,...P,1]; };
  // Weg aus Punkten [x,y,z]: Lage und Blickrichtung an Stelle u
  const lage = (P,u,n) => { const a = glatt(P,kl(u,0,1)), b = glatt(P,kl(u+.012,0,1)), c = glatt(P,kl(u-.012,0,1)), f = [b[0]-c[0],b[1]-c[1],b[2]-c[2]]; return [a.slice(0,3),f,typeof n === 'function' ? n(u,a) : n]; };
  const lang = P => { let l = 0, a = glatt(P,0); for (let i=1;i<=24;i++){ const b = glatt(P,i/24); l += Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]); a = b; } return l; };
  // Volk: jedes Tier mit eigenem Platz. Wer steht: x,z,ry. Wer läuft: weg, tempo (Stück je s), o Versatz, zur = Rückweg. ko = Versatz der Kraft, false = macht nicht mit
  const volk = (h,art,L) => { const t = h.t; L.forEach((o,i) => { const ko = o.ko ?? .09*i, k = ko === false ? -1 : kp(t,ko), dran = k > 0 && k < 1, zz2 = k >= 1 ? t-DAUER : dran ? 20+START+ko : t, tt = t*(.9+.02*(i%9))+i*3.7;
      if (o.weg){ const l = o.l || (o.l = lang(o.weg)), p0 = ((zz2*o.tempo+(o.o || 0))%1+1)%1, p = o.zur ? 1-p0 : p0, [P,f0,n] = lage(o.weg,p,o.n), f = o.zur ? f0.map(v => -v) : f0, ein = o.ganz ? 1 : Math.min(1,p0*8,(1-p0)*8); if (ein < .06) return;
        TIER3D[art](h,P[0],P[2],{y:P[1],mat:mat(P,f,n || [0,1,0]),q:o.q*ein,st:5,t:tt,akt:dran ? 'kraft' : o.last ? 'trag' : 'lauf',ph:dran ? k : (zz2*o.tempo*l/(87*o.q)+(o.o || 0)*7)%1,...(o.last ? {last:o.last} : {}),fern:.6,...o.mehr}); return; }
      const arbeit = o.akt || 'ruhe', takt = o.takt || .4, pause = o.pause || 0, b = ((t*takt+zz(i,3))%1), ph = pause ? (b-pause)/(1-pause) : b, mach = arbeit !== 'ruhe' && ph >= 0;
      TIER3D[art](h,o.x ?? o.P[0],o.z ?? o.P[2],{...(o.P ? {y:o.P[1],mat:mat(o.P,o.f,o.n)} : {}),...(o.y !== undefined ? {y:o.y} : {}),q:o.q,st:5,t:tt,ry:(o.ry || 0)+.05*Math.sin(t*.5+i),kopf:dran || mach ? 0 : .32*Math.sin(t*.55+i*2.1),akt:dran ? 'kraft' : mach ? arbeit : 'ruhe',ph:dran ? k : ph,fern:.6,...o.mehr}); }); };
  // kleine Ameise als Baustein für Ketten, Flöße und Säulen aus Schwestern: p Mitte, u Körperrichtung, n oben
  const kleine = (g,p,u,n,q,c,arm = 1) => { u = V.norm(u); n = V.norm(n); const s = V.cross(u,n), P = (a,b,d) => [p[0]+(u[0]*a+n[0]*b+s[0]*d)*q,p[1]+(u[1]*a+n[1]*b+s[1]*d)*q,p[2]+(u[2]*a+n[2]*b+s[2]*d)*q], d = c[1]; kugel(g,P(-10,1,0),[8*q,7.4*q,8*q],c[0],7,9); kugel(g,P(0,1,0),[4.6*q,4.4*q,4.6*q],d,5,7); kugel(g,P(9.5,2,0),[6.4*q,5.8*q,6.4*q],c[0],7,9); for (const k of [-1,1]){ kugel(g,P(11,4,k*4.6),[1.8*q,1.8*q,1.8*q],'#140806',4,5); for (const j of [-1,0,1]) rohr(g,[[...P(1+j*2,0,k*2),1.7*q],[...P(2+j*9,6,k*10*arm),1.5*q],[...P(3+j*15,-1,k*17*arm),.8*q]],d,5,5,0); rohr(g,[[...P(15,4,k*2),1.1*q],[...P(21,8,k*7),.8*q]],d,3,4,0); } };
  // Randstück: wenige große Brocken in ungleichen Gruppen, dazwischen freie Erde
  const brocken = (h,S,x,y,a,i,F,o = {}) => { const c = Math.cos(a), s = Math.sin(a), n = h.sn(i*.23,2,o.sd || 7), gr = h.sn(i*.61,5,o.sd || 3); if (n < (o.ab ?? .52) || gr < (o.klein ?? .42)) return 0; const g = neu(), q = mix(o.min || 5,o.max || 21,gr*gr*1.4); stein(g,[0,0,0],q,F[(i*7)%F.length],i*1.3,o.platt || .72); S.dazu(g,M.kette(M.ort(x+c*q*.35,y+s*q*.35,3),M.rz(a))); return gr; };
  return {TAU,kl,wei,mix,puls,zz,leg,leb,teil,kp,mat,lage,lang,volk,kleine,brocken};
})();

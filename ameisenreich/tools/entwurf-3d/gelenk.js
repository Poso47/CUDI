// Gelenkige Tiere: gleiche Figur wie im Spiel, aber jedes Bein beugt sich zu einem echten Fußpunkt, der stehen bleibt.
const GELENK = (() => {
  const {V,M,neu,gitter,kugel,rohr,dazu,fest,laden,leib} = D3, TAU = Math.PI*2, HALT = {}, TON = {licht:'#fff0c4',glanz:1,zwei:1}, kl = (x,a,b) => Math.min(b,Math.max(a,x));
  // Gang ohne Rutschen: X = gelaufener Weg. Ein Fuß steht fest, bis der Körper an ihm vorbei ist, dann schwingt er vor. Rückgabe [Wegpunkt, Hub 0..1]
  const fuss = (X,k,schritt,stand = .62) => { const p = X/schritt+(k%2 ? .5 : 0)+(k%3)*.04, n = Math.floor(p), q = p-n, o = (k%2 ? .5 : 0)+(k%3)*.04, wo = m => (m+stand/2-o)*schritt; if (q < stand) return [wo(n),0]; const u = (q-stand)/(1-stand), e = u*u*(3-2*u); return [wo(n)+e*schritt,Math.sin(u*Math.PI)]; };
  // Bein aus Schenkel a und Schiene b, Knie zeigt nach hoch
  const bein = (g,H,f,a,b,hoch,dick,c,zeh) => { let d = V.sub(f,H), l = V.len(d); const m = (a+b)*.985; if (l > m){ f = V.add(H,d,m/l); d = V.sub(f,H); l = m; } const n = V.mul(d,1/l), x = kl((a*a-b*b+l*l)/(2*l),-a,a), h = Math.sqrt(Math.max(0,a*a-x*x)); let u = V.sub(hoch,V.mul(n,V.dot(hoch,n))); u = V.norm(u); const K = V.add(V.add(H,n,x),u,h), an = V.add(f,V.norm(V.sub(K,f)),dick*1.1); rohr(g,[[...H,dick],[...V.add(V.mix(H,K,.5),u,dick*.45),dick*1.42],[...K,dick*.86]],c,5,6,0); rohr(g,[[...K,dick*.98],[...V.add(V.mix(K,an,.55),u,-dick*.12),dick*.8],[...an,dick*.55]],c,4,5,0); rohr(g,[[...an,dick*.6],[...V.add(V.mix(an,f,.6),zeh,dick*.4),dick*.45],[...V.add(f,zeh,dick*2.2),dick*.25]],c,3,4,0); };
  const HUE = [[11,10.5,4],[6,10,4.4],[1,10,4]], HEIM = [[23,18],[6.5,22],[-13,20]];
  // o: key, art {k,h,b}, M (samt Größe), fuss: sechs Weltpunkte (0..2 rechts z+, 3..5 links), kopf [gier,nick], kiefer 0..1, hinter [hoch,seit], fuehler [..4 Winkel], larve 0/1, t
  const ameise = (D,o) => { const g = neu(), A = o.art, I = M.inv(o.M), t = o.t || 0, hi = o.hinter || [0,0], ki = o.kiefer ?? .15;
    gitter(g,(u,v) => { const a = u*Math.PI, b = v*TAU, q = (1+Math.cos(a))/2; return [-17-Math.cos(a)*13.5-Math.abs(hi[0])*.12*q,13.5+Math.sin(a)*Math.cos(b)*9.6+hi[0]*q,Math.sin(a)*Math.sin(b)*9.4+hi[1]*q]; },13,13,u => (u*6|0)%2 ? A.h : V.mix(D3.farbe(A.h),[.04,.02,.03],.28)); kugel(g,[-2.6,10.5,0],[3,3.6,2.7],A.k,5,6); kugel(g,[6,11.8,0],[9,5.6,4.9],A.k,8,10);
    const K = neu(), F = o.fuehler || [0,0,0,0]; kugel(K,[20.5,13,0],[7.6,6.4,7.2],A.k,9,11); for (const z of [-1,1]){ const j = z > 0 ? 0 : 2; kugel(K,[23.4,15.6,z*5.7],[2,2.3,1.6],'#120b10',4,6); rohr(K,[[27,10.6,z*3.4,1.6],[31.5,9.8,z*(4.2+ki*4.4),1.4],[34.5,9.6,z*(.7+ki*4.6),.5]],A.b,5,5,0); rohr(K,[[25,17.4,z*3,.95],[31,24+F[j],z*(8+F[j+1]*.4),.85],[37,23+F[j]*1.5,z*(10.5+F[j+1]*.8),.8],[42,19.5+F[j]*2,z*(12+F[j+1]*1.3),.6]],A.b,8,5,0); }
    // Larve im Maul: nur sie hat Spinndrüsen, die Weberameise führt sie wie ein Weberschiffchen
    if (o.larve) gitter(K,(u,v) => { const a = u*Math.PI, b = v*TAU, x = 31+(1-Math.cos(a))*9, r = (3.4+.35*Math.sin(u*26))*Math.pow(Math.sin(a),.6)*(1-.35*u); return [x,9.8+Math.cos(b)*r+Math.sin(u*3+t*9)*.7,Math.sin(b)*r]; },16,9,u => (u*13|0)%2 ? '#fff4da' : '#ecd9ae');
    const kM = M.um([13.5,12.2,0],M.kette(M.ry(o.kopf ? o.kopf[0] : 0),M.rz(o.kopf ? o.kopf[1] : 0))); dazu(g,K,kM);
    o.fuss.forEach((w,k) => { const i = k%3, z = k < 3 ? 1 : -1, H = [HUE[i][0],HUE[i][1],HUE[i][2]*z], f = M.pkt(I,w); bein(g,H,f,16.5,21,[.12*(1-i),1,z*.34],1.5,A.b,[[.6,0,z*.8],[.15,0,z],[-.6,0,z*.8]][i]); });
    D.push({m:HALT[o.key] = laden(fest(g,0),HALT[o.key]),M:o.M,...TON,linie:1.4}); return {spitze:M.pkt(o.M,M.pkt(kM,o.larve ? [49,9.8,0] : [34.5,9.6,0]))}; };
  // Käfer: o.fuss sechs Weltpunkte, kopf Nicken, fuehler Winkel, zu 0..1 Beine angelegt
  const KD = '#2a1c22', kH = [[38,20,40],[4,20,42],[-32,20,40]];
  const kaefer = (D,o) => { const g = neu(), I = M.inv(o.M), n = o.nick || 0, f = o.fuehler || 0; gitter(g,(u,v) => { const a = u*Math.PI, b = v*TAU; return [-Math.cos(a)*66,29+Math.sin(a)*Math.cos(b)*(Math.cos(b) > 0 ? 44 : 24),Math.sin(a)*Math.sin(b)*52]; },12,14,u => (u*9|0)%2 ? KD : '#4a2c2c');
    const K = neu(); kugel(K,[50,30,0],[22,30,42],KD,7,11); kugel(K,[74,25,0],[21,20,25],KD,7,10); for (const z of [-1,1]){ kugel(K,[80,32,z*19],[7,8,6],'#fff3dc',5,7); kugel(K,[85,33,z*21],[3.4,4.4,3.2],'#120b10',4,6); kugel(K,[60,46,z*25],[11,6,9],'#fff3dc',5,7); rohr(K,[[91,19,z*7,4],[100,15,z*(10+f*3),3.4],[106,14,z*(3+f*4),1]],'#6a3a2a',4,5,0); const w = Math.sin(o.t*13+z)*5*f; rohr(K,[[90,31,z*12,2.4],[100,42+w,z*20,2],[108,40+w,z*27,3.4]],KD,6,5,0); } dazu(g,K,M.um([48,28,0],M.kette(M.rz(n),M.ry(n*.6))));
    o.fuss.forEach((w,k) => { const i = k%3, z = k < 3 ? 1 : -1; bein(g,[kH[i][0],kH[i][1],kH[i][2]*z],M.pkt(I,w),34,46,[.2*(1-i),1,z*.6],5.4,KD,[[.5,0,z*.7],[.1,0,z],[-.5,0,z*.7]][i]); });
    D.push({m:HALT[o.key] = laden(fest(g,0),HALT[o.key]),M:o.M,...TON,linie:1.6}); };
  return {fuss,ameise,kaefer,HEIM};
})();

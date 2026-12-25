// Bauteile des Designs D als dehnbare Bilder (assets/ui). Wird nach stil.js geladen, Aufruf über teile.mjs.
window.teile = async () => { const M = 14, R = {}; X.imageSmoothingQuality = 'high';
  const neu = () => { X.setTransform(1,0,0,1,0,0); X.clearRect(0,0,cvS.width,cvS.height); X.setTransform(Z,0,0,Z,0,0); };
  const cut = (x,y,w,h,q=.9) => { const c = document.createElement('canvas'); c.width = w*Z; c.height = h*Z; c.getContext('2d').drawImage(cvS,x*Z,y*Z,w*Z,h*Z,0,0,w*Z,h*Z); return c; }, out = (n,c,q=.88) => R[n] = c.toDataURL('image/webp',q);
  const spiegel = c => { const y = c.getContext('2d'), h = c.width/2, k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c,0,0); y.clearRect(h,0,h,c.height); y.save(); y.translate(c.width,0); y.scale(-1,1); y.drawImage(k,0,0,h,c.height,0,0,h,c.height); y.restore(); return c; };
  // Rahmen: Rinde, Lehmband mit Punkten, Nieten. Ecke 44, Kante 160/64, Rand 14 für den Schatten. Mitte leer
  neu(); { const x = 40, y = 40, w = 248, h = 152; platte(form(x,y,w,h,24,1.7,3),'rinde',{y0:y,y1:y+h,dick:6,sch:5,hell:.38,dun:.35,sk:.42});
    const l = form(x+8,y+8,w-16,h-16,18,.7,3); X.save(); X.clip(l); const g = X.createPattern(tex('ton'),'repeat'); g.setTransform(new DOMMatrix().scale(.6)); X.fillStyle = g; X.fillRect(x,y,w,h); X.fillStyle = 'rgba(60,16,2,.12)'; X.fillRect(x,y,w,h); X.restore(); X.lineWidth = 2; X.strokeStyle = '#2a1206'; X.stroke(l);
    const P = (a,b) => { for (const [d,c] of [[0,'rgba(60,18,4,.85)'],[1.1,'rgba(255,214,166,.6)']]){ X.fillStyle = c; X.beginPath(); X.arc(a,b+d,1.7,0,7); X.fill(); } };
    for (let k=-2;k<22;k++){ const a = x+48+k*8; P(a,y+14.5); P(a,y+h-14.5); } for (let k=-2;k<10;k++){ const b = y+48+k*8; P(x+14.5,b); P(x+w-14.5,b); }
    const q = form(x+21,y+21,w-42,h-42,11,.5,7); X.save(); X.globalCompositeOperation = 'destination-out'; X.fillStyle = '#000'; X.fill(q); X.restore(); X.save(); X.clip(q); X.lineWidth = 9; X.strokeStyle = 'rgba(70,26,4,.55)'; X.filter = 'blur(3px)'; X.stroke(q); X.restore(); X.lineWidth = 2; X.strokeStyle = '#2a1206'; X.stroke(q);
    for (const [a,b,u] of [[x+13,y+13,3],[x+13,y+h-13,1]]){ platte(rund(a,b,9.5,u,.5),'chitin',{dick:2,sch:4,lw:2,y0:b-10,y1:b+10,rand:'#0d0403',hell:.7}); platte(rund(a,b,5.2,u+4,.3),'harz',{dick:0,sch:0,lw:1.4,y0:b-6,y1:b+6,rand:'#3a1604',hell:.35,glanz:.2}); }
    const c = spiegel(cut(x-M,y-M,w+2*M,h+2*M)), t = c.getContext('2d'), o = (M+44)*Z, H = c.height, L = H-2*o, k = document.createElement('canvas'); k.width = c.width; k.height = H; const kk = k.getContext('2d'); kk.drawImage(c,0,0);
    t.clearRect(0,o+L/2,c.width,L/2); t.save(); t.translate(0,2*o+L); t.scale(1,-1); t.drawImage(k,0,o,c.width,L/2,0,o,c.width,L/2); t.restore();
    const f = 14*Z, z = document.createElement('canvas'); z.width = c.width; z.height = f; const zz = z.getContext('2d'); zz.drawImage(k,0,o,c.width,f,0,0,c.width,f); zz.globalCompositeOperation = 'destination-in'; const v = zz.createLinearGradient(0,0,0,f); v.addColorStop(0,'#000'); v.addColorStop(1,'transparent'); zz.fillStyle = v; zz.fillRect(0,0,c.width,f); t.drawImage(z,0,o+L); out('rahmen',c); }
  // Schild, Knöpfe, Anzeige: links und rechts feste Kappe, Mitte dehnbar. Rand 8
  const leiste3 = (n,w,h,f) => { neu(); f(40,40,w,h); out(n,spiegel(cut(32,34,w+16,h+28))); };
  leiste3('schild',220,42,(x,y,w,h) => D_.schild(x,y,w,h,'')); leiste3('haupt',200,46,(x,y,w,h) => D_.knopf(x,y,w,h,true)); leiste3('zweit',200,46,(x,y,w,h) => D_.knopf(x,y,w,h,false)); leiste3('anzeige',160,34,(x,y,w,h) => D_.chip(x,y,w,h));
  leiste3('balken',160,18,(x,y,w,h) => platte(form(x,y,w,h,9,.5,2),'chitin',{dick:2,sch:3,lw:2,y0:y,y1:y+h,rand:'#0d0403'}));
  for (const [n,an] of [['rund',false],['rundan',true]]){ neu(); D_.rk(90,90,37,an); out(n,cut(46,46,88,99)); }
  neu(); stern(60,60,26,true); out('stern',cut(30,30,60,64)); neu(); stern(60,60,26,false); out('sternaus',cut(30,30,60,64));
  // Materialflächen, nahtlos
  const flaeche = (n,k,g,q,ton) => { const c = document.createElement('canvas'); c.width = c.height = g; const y = c.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(tex(k),0,0,g,g); if (ton){ y.fillStyle = ton; y.fillRect(0,0,g,g); } out(n,c,q); };
  flaeche('holz','hell',640,.8,'rgba(255,240,206,.35)'); flaeche('lehm','ton',384,.72); flaeche('rinde','rinde',512,.72,'rgba(20,6,0,.35)'); flaeche('chitin','chitin',256,.75);
  return R; };

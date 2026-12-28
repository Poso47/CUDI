// Reviere als begehbare Orte statt Bühnenbild: Schrägsicht, Wahrzeichen steht im Raum, Tiere sind darauf, darin und dahinter. Jeder Ort mit eigenem Grundriss
(() => {
  const {V,M,neu,kugel,rohr,stein,gitter,dazu,kegel} = D3, {TAU,kl,wei,mix,puls,zz,leg,teil,volk,pl,gruppe,buschel} = BAU3D;
  const ORT = (art,neuArt,gr,x0,o) => { RAUM_ART[neuArt+'V'] = {...RAUM_ART[art+'V'],schraeg:{y:330,zy:-30},steig:74,...o}; WACHS(neuArt,gr,x0,o.dichte || 1,{platz:o.platz}); };
  // ruhige Wand ohne Wandbild: w = [Fuge, dunkel, mittel, hell], dazu der Boden des alten Raums
  const ruhig = (art,w,rand) => (x,y,TT,h) => { if (TT <= 0 || y-h.boden(x) < 62) return RAUM_ART[art+'V'].stoff(x,y,TT,h); const [d,n] = BAU3D.zell(x/46+.3*Math.sin(y/40),y/30,.75); return [d < .07 ? -7 : 5*n+3*h.sn(x/9,y/9,4),d < .07 ? w[0] : n > .66 ? w[3] : n > .33 ? w[2] : w[1]]; };
  const zeit = h => h.t-20, gs = h => kl(h.w ? (h.w.xr-h.w.xl)/420 : 1,.5,1.1);
  // Platte mit freiem Umriss: P Punkte [x,z] im Kreis, oben y1, unten y0, leicht gewölbt
  const platte = (g,P,y0,y1,oben,seite,rund = 3) => { const n = P.length, cx = P.reduce((a,p) => a+p[0],0)/n, cz = P.reduce((a,p) => a+p[1],0)/n, at = v => { const i = v*n, a = Math.floor(i)%n, b = (a+1)%n, f = i-Math.floor(i); return [mix(P[a][0],P[b][0],f),mix(P[a][1],P[b][1],f)]; }; gitter(g,(u,v) => { const [x,z] = at(v%1); if (u < .3) return [mix(x,cx,-.04*(1-u/.3)),mix(y0,y1-rund,u/.3),mix(z,cz,-.04*(1-u/.3))]; const f = (u-.3)/.7; return [mix(x,cx,f),y1-rund*Math.pow(1-f,3),mix(z,cz,f)]; },16,n*4,(u,v) => u < .3 ? seite(u/.3,v) : oben((u-.3)/.7,v,at(v%1))); return g; };
  const kreis = (cx,cz,rx,rz,n,j,sd) => Array.from({length:n},(_,i) => { const a = i/n*TAU, r = 1+j*(zz(i,sd)-.5); return [cx+Math.cos(a)*rx*r,cz+Math.sin(a)*rz*r]; });

  // ---- GOLDENE DORNAMEISE: der Kranz. Drei verdrehte Dornranken liegen als Ring im Sand, außen stehen die Dornen auf, innen sammelt sich das Volk
  { const T = teil('od'), H = ['#8a3f2a','#63291d','#a9553a'], CX = -4, CZ = -96, N = 21;
    const rad = h => 108*gs(h), auf = (h,a,d = 0) => { const R = rad(h)+d, x = CX+Math.cos(a)*R*1.18, z = CZ+Math.sin(a)*R*.68; return [x,h.bodY(x,z),z]; };
    const dorn = (l,b,i) => { const g = neu(); gitter(g,(u,v) => { const a = v*TAU, r = b*Math.pow(1-u,.75)*(1+.12*Math.sin(a*3+i)*(1-u)); return [(.3+.35*zz(i,4))*l*u*u+Math.cos(a)*r,l*u*(1-.12*u),Math.sin(a)*r]; },20,12,(u,v) => u > .7 ? '#ffe9b8' : u > .64 ? '#4a1c12' : (v*4+u*2)%1 < .2 ? H[1] : H[i%2 ? 0 : 2]); return g; };
    ORT('dorn','dornO','mittel',-8,{dichte:.75,
      fest:(h,D) => { const S = h.sam(D,{linie:1.8}), rr = h.rnd(8), s = gs(h);
        for (let q=0;q<3;q++){ const g = neu(), P = Array.from({length:49},(_,i) => { const a = i/48*TAU, w = a*5+q*TAU/3, p = auf(h,a,Math.cos(w)*9*s); return [p[0],p[1]+10*s+Math.sin(w)*7*s,p[2],(8+1.6*Math.sin(a*3+q))*s]; }); rohr(g,P,(u,v) => (v*6+Math.sin(u*60)*.4)%1 < .2 ? '#4a1c12' : H[(q+1)%3],150,10,0); pl(S,g); }
        // Mulde in der Mitte: festgetretener Sand, Nestloch mit Kragen
        { const g = neu(), y = h.bodY(CX,CZ); gitter(g,(u,v) => { const a = v*TAU, r = 25*s*(1-u*.72)*(1+.07*Math.sin(a*4+1)); return [CX+4+Math.cos(a)*r*1.1,y+13*s*Math.sin(Math.min(1,u*1.35)*1.57)-(u > .74 ? (u-.74)*62*s : 0),CZ-6+Math.sin(a)*r*.85]; },18,36,(u,v) => u > .8 ? '#4a2c12' : (u*7+.4*Math.sin(v*19))%1 < .25 ? '#b07f45' : '#e0b36c'); pl(S,g); }
        gruppe(h,0,-40,26,170,40,9,(x,y,z,k,q) => { const g = neu(); stein(g,[0,1,0],q(2,6),['#f3e2b4','#c79a55','#b98534'][k%3],k,.6); pl(S,g,M.ort(x,y,z)); });
        for (const [u,z,n,l] of [[.08,-150,9,44],[.93,-128,8,38],[.72,-178,7,34]]){ const x = mix(h.w.xl,h.w.xr,u); buschel(S,x,h.bodY(x,z),z,n,l*s,2,[['#c9a84a','#94762c'],['#aab05a','#7c8238']],rr,'#f6e2a0'); }
        S.ab(); },
      leben:h => { const z = zeit(h), uhr = (z-3.6)/2.6*TAU, weg = 1-wei(7.4,8.8,z), s = gs(h);
        for (let i=0;i<N;i++){ const a = (i+.4*zz(i,2))/N*TAU, an = ((a+1.57)%TAU), k = z < 3.6 ? 0 : kl((uhr-an)*1.4,0,1), sp = k > 0 ? (1-Math.exp(-6*k)*Math.cos(11*k))*weg : 0, hin = .5-.5*Math.sin(a), l = (mix(20,84,Math.pow(hin,1.3))+18*zz(i,5))*(1+.55*sp)*s, p = auf(h,a,5*s);
          leg(h,T(h,'d'+i,() => dorn(1,.125+.05*zz(i,9),i)),M.kette(M.ort(p[0],p[1]+9*s,p[2]),M.ry(-a),M.rz(-.32-.18*zz(i,8)-.2*sp+.01*Math.sin(h.t+i)),M.gr(l)),{linie:1.6}); if (sp > .02 && k < .9) h.puff && h.puff(p[0],p[1]+4,p[2]+4,6*k*s,.45*(1-k),'#f2d48c'); }
        volk(h,'polyrh',[{x:0,z:0}]); },
      platz:(h,{zahl,q}) => { const L = [], n1 = Math.round(zahl*.22), n2 = Math.round(zahl*.45), n3 = zahl-n1-n2, W = Array.from({length:26},(_,i) => { const p = auf(h,i/25*TAU*.985+1.2); return [p[0],p[1]+17*gs(h),p[2]]; });
        for (let i=0;i<n1;i++) L.push({weg:W,q:q*.95,tempo:.022,o:(i+.35*zz(i,3))/n1,ganz:1,ko:false});
        for (let i=0;i<n2;i++){ const a = (i+.3*zz(i,4))/n2*TAU+.5, p = auf(h,a,-(i%2 ? 36 : 66)*gs(h)); L.push({x:p[0],z:p[2],q,ry:Math.atan2(p[2]-CZ,CX-p[0])+(zz(i,6)-.5)*.9,ko:.05*i,...(i%3 === 0 ? {akt:'grab',takt:.3,pause:.4} : {})}); }
        for (let i=0;i<n3;i++){ const a = [.45,2.55,1.35,-.35,3.5,2.0,.95,-2.6][i%8]+.1*zz(i,2), p = auf(h,a,(30+16*zz(i,7))*gs(h)); L.push({x:kl(p[0],h.w.xl+24,h.w.xr-24),z:kl(p[2],-165,-13),q:q*1.05,ry:-a+(zz(i,9)-.5)*.8,ko:.07*i}); }
        return L; }}); }

  // ---- RIESENOHRWURM: der Lavasee. Glut in einer Senke, Basaltplatten als Trittsteine, hinten der Schlot. Zwei Felszangen ragen aus dem See und schnappen zu
  { const T = teil('ok'), BA = ['#5a4d5e','#483c4e','#6d5f70','#3a3040'], CX = 34, CZ = -92;
    const see = h => { const s = gs(h); return Array.from({length:22},(_,i) => { const a = i/22*TAU, r = 1+.16*Math.sin(a*3+1)+.09*Math.sin(a*5); return [CX+Math.cos(a)*142*s*r,CZ+Math.sin(a)*70*r]; }); }, sy = (h,z) => h.bodY(CX,z)+9;
    const INS = [[-74,-92,25],[-20,-62,28],[34,-108,26],[92,-74,29],[-28,-132,16],[62,-52,13]];
    ORT('krater','kraterO','groß',20,{dichte:.6,stoff:ruhig('krater',['#241a28','#372b3b','#41343f','#4d3e50']),
      fest:(h,D) => { const S = h.sam(D,{linie:1.7}), rr = h.rnd(5), s = gs(h), P = see(h);
        // Ufer aus kantigen Basaltbrocken, ungleich hoch, vorn niedrig
        P.forEach(([x,z],i) => { const g = neu(), r = (z > CZ+20 ? 7+5*zz(i,2) : 11+11*zz(i,4))*s; stein(g,[0,0,0],r,BA[i%4],i*1.7,.7); pl(S,g,M.ort(x+rr(-3,3),h.bodY(x,z)+r*.25,z+rr(-2,2)),M.ry(i)); if (i%3 === 0){ const q = neu(); stein(q,[0,0,0],r*.5,BA[(i+1)%4],i*3.1,.8); pl(S,q,M.ort(x+r,h.bodY(x,z)+2,z+r*.7)); } });
        // Schlot hinten links: Säulenbasalt, Krater oben offen, Rinne zum See
        { const X = CX-128*s, Zz = -150, y = h.bodY(X,Zz), g = neu(); gitter(g,(u,v) => { const a = v*TAU, e = 1+.09*Math.sin(a*7)+.05*Math.sin(a*3+2), r = (u < .86 ? mix(62,24,Math.pow(u/.86,.7)) : mix(24,15,(u-.86)/.14))*s*e; return [X+Math.cos(a)*r,y-4+(u < .86 ? u/.86*98 : 98-(u-.86)*70)*s,Zz+Math.sin(a)*r*.62]; },30,56,(u,v) => u > .9 ? '#ff9a2e' : u > .85 ? '#d8481a' : zz(Math.floor(v*21),3+Math.floor(u*5+zz(Math.floor(v*21),1)*2)) > .55 ? '#5e5062' : zz(Math.floor(v*21),9) > .5 ? '#44384a' : '#534658'); pl(S,g);
          const q = neu(); rohr(q,[[X+10*s,y+94*s,Zz+14,6*s],[X+26*s,y+58*s,Zz+25,7*s],[X+38*s,y+24*s,Zz+38,8*s],[X+62*s,sy(h,CZ+4)+3,CZ+4,11*s]],(u,v) => (u*13+Math.sin(v*TAU)*.6)%1 < .28 ? '#ffd25a' : '#f0701e',40,10,0); pl(S,q); }
        gruppe(h,20,-20,18,190,14,4,(x,y,z,k,q) => { const g = neu(); stein(g,[0,1,0],q(3,8),BA[k%4],k,.7); pl(S,g,M.ort(x,y,z)); });
        S.ab(); },
      leben:h => { const z = zeit(h), s = gs(h), P = see(h), zu = puls(3.6,4.7,5.6,7.2,z);
        leg(h,T(h,'see'+Math.round(h.t*6)%36,() => { const f = (Math.round(h.t*6)%36)/36*TAU; return platte(neu(),P,-18,0,(u,v,[x,q]) => { const X = mix(x,CX,u), Q = mix(q,CZ,u), w = Math.sin(X*.055+Math.sin(Q*.09+f)*1.6)+Math.sin(Q*.13-X*.03+f); return u < .07 ? '#7e2412' : w > 1.15 ? '#ffe27a' : w > .35 ? '#ffab35' : w > -.9 ? '#f0701e' : '#c23f16'; },() => '#7e2412',1); }),M.kette(M.ort(0,sy(h,0),0),[1,0,0,0,0,1,0,0,0,-74/200,1,0,0,0,0,1]),{linie:1.2,hell:.35,ohneSch:1});
        INS.forEach(([x,Q,r],i) => { if (i >= [2,3,4,5,6][h.st-1]) return; leg(h,T(h,'in'+i,() => platte(neu(),kreis(0,0,r*s,r*.62*s,7,.35,i),-9,6,(u,v) => zz(Math.floor(v*7),i) > .5 ? '#75667a' : '#665869',() => '#33293a',2)),M.kette(M.ort(CX+x*s,sy(h,Q)+1.3*Math.sin(h.t*.9+i*2),Q),M.rx(.2),M.rz(.025*Math.sin(h.t*.7+i))),{linie:1.7}); });
        // Zangen: zwei gebogene Hörner aus Obsidian, kommen beim Ereignis hoch und schließen sich
        for (const v of [-1,1]) leg(h,T(h,'za'+v,() => { const g = neu(); rohr(g,[[0,-20,0,17],[v*30,18,0,16],[v*42,58,0,12.5],[v*28,96,0,8],[v*6,116,0,1.4]],(u,w) => u > .86 ? '#ffb03a' : (w*7+u*3)%1 < .16 ? '#e8571c' : (w*7)%1 < .5 ? '#4b3b4c' : '#3a2d3c',44,14,0); for (let i=0;i<4;i++) kegel(g,[v*(39-i*2.2),34+i*15,0],[v*(22-i*2),40+i*15,2],5.5-i*.8,'#2c2130',7); return g; }),M.kette(M.ort(CX+22*s+v*(16-9*zu)*s,sy(h,-124)-24+24*zu,-124),M.rz(v*(-.06+.2*zu)),M.gr((.78+.2*zu)*s)),{linie:2});
        h.lichter = [[CX,-50,CZ,190,'#ff8a3a',.55+.25*zu]]; volk(h,'o4',[{x:0,z:0}]); h.ruck = 1.1*puls(4.5,4.65,4.9,5.4,z)*(.5+.5*Math.sin(z*30)); },
      platz:(h,{zahl,q,xl,xr}) => { const s = gs(h), L = [], n = [2,3,4,5,6][h.st-1];
        for (let i=0;i<n && L.length<zahl;i++){ const [x,Q,r] = INS[i]; if (r < 24) continue; L.push({x:CX+x*s,z:Q,y:sy(h,Q)+7,q:q*.86,ry:[.4,2.7,-.5,3.5,1][i%5],ko:.08*i}); }
        const U = [[.08,-24,.3],[.93,-24,2.9],[.25,-13,-.15],[.74,-12,3.25],[.05,-66,1],[.96,-78,3.6],[.12,-98,.1],[.93,-140,3.9],[.6,-176,-1.3],[.75,-168,-2],[.4,-180,-1.6],[.03,-128,.6]]; for (let i=0;L.length<zahl && i<U.length;i++){ const [u,Q,ry] = U[i]; L.push({x:mix(xl+20,xr-20,u),z:Q,q:q*(.95+.12*zz(i,3)),ry,ko:i%3 ? .06*i : false}); }
        return L; }}); }

  // ---- FELDWESPE: die hängende Wabe. Ein Schirm aus Papierzellen hängt frei an einem Stiel unter dem Ast, sechs Felder klappen wie Schirmbahnen
  { const T = teil('os'), PA = ['#e2d6ba','#c4b594','#f0e7d0'], CX = -2, CY = -4, CZ = -92, r0 = 8.2;
    const zellen = Array.from({length:91},(_,k) => k), HEX = []; for (let a=-5;a<=5;a++) for (let b=-5;b<=5;b++){ const c = -a-b; if (Math.max(Math.abs(a),Math.abs(b),Math.abs(c)) > 5 || Math.abs(a) === 5 && zz(b+9,3) > .6) continue; HEX.push([(a+b/2)*r0*1.74,b*r0*1.5]); }
    const feld = i => { const g = neu(); for (const [x,y] of HEX){ const w = ((Math.atan2(y,x)+TAU)%TAU)/TAU*6, d = Math.hypot(x,y); if (d < 2 ? i : Math.floor(w) !== i) continue; const tief = 15+6*zz(Math.round(x),4)-d*.09, voll = zz(Math.round(x+y*3),7), q = neu(); gitter(q,(u,v) => { const e = Math.floor(v*6+.001), f = v*6-e, A = (e/6+1/12)*TAU, B = ((e+1)/6+1/12)*TAU, X = mix(Math.cos(A),Math.cos(B),f), Y = mix(Math.sin(A),Math.sin(B),f), R = u < .4 ? r0*.98 : u < .55 ? r0*.8 : u < .8 ? r0*.74 : r0*.74*(1-(u-.8)/.2); return [X*R,Y*R,u < .4 ? u/.4*tief : u < .55 ? tief : mix(tief,voll > .7 ? tief-2 : 3,Math.min(1,(u-.55)/.25))]; },10,24,(u,v) => u > .56 ? (voll > .7 ? '#efe8d4' : voll > .45 && u > .8 ? '#f6edd0' : '#4c4336') : u > .4 ? '#fbf4e2' : PA[Math.floor(u*9+x)%2 ? 0 : 1]); dazu(g,q,M.ort(x,y,0)); } return g; };
    ORT('schirm','schirmO','mittel',6,{dichte:.8,stoff:ruhig('schirm',['#2f2620','#443830','#4d4036','#584a3e']),
      fest:(h,D) => { const S = h.sam(D,{linie:1.6}), rr = h.rnd(21), s = gs(h);
        // Ast quer unter der Decke, schief, mit Rindenfurchen und einem abgebrochenen Seitenast
        { const g = neu(); rohr(g,[[h.w.xl-12,38,-128,15*s],[mix(h.w.xl,CX,.5),58,-112,13*s],[CX,71,CZ-6,12*s],[mix(CX,h.w.xr,.5),60,-122,9*s],[h.w.xr+12,66,-150,7*s]],(u,v) => { const k = (v*8+.5*Math.sin(u*14+v*20)+8)%1; return k < .22 ? '#584c3e' : k > .78 ? '#a3937b' : '#82735f'; },60,14,0); rohr(g,[[CX-88*s,57,CZ-16,7*s],[CX-104*s,68,CZ+8,5.5*s],[CX-112*s,80,CZ+20,4.6*s]],'#82735f',14,9,1); pl(S,g); }
        gruppe(h,0,-80,20,190,70,9,(x,y,z,k,q) => { const g = neu(); stein(g,[0,1,0],q(3,8),['#d9d2c2','#9c927f','#efe9da'][k%3],k,.5); pl(S,g,M.ort(x,y,z)); });
        // Papierfetzen und Holzfasern unter der Wabe: hier wird gebaut
        gruppe(h,CX,-78,16,70*s,32,3,(x,y,z,k,q) => { const g = neu(); rohr(g,[[-q(5,11),1,0,1.2],[0,2.5,1,1.6],[q(5,11),1,2,.6]],PA[k%3],8,5,0); pl(S,g,M.ort(x,y,z),M.ry(k*1.9)); });
        for (const [u,z,l] of [[.06,-60,58],[.12,-140,46],[.95,-96,52],[.86,-172,40]]){ const x = mix(h.w.xl,h.w.xr,u); buschel(S,x,h.bodY(x,z),z,10,l*s,1.8,[['#c0c060','#8d9038'],['#d4cf78','#a3a04a']],rr,'#f0e8a0'); }
        S.ab(); },
      leben:h => { const z = zeit(h), s = gs(h)*[.55,.72,.86,.95,1][h.st-1]*.98, zu = puls(3.6,4.7,5.4,7,z), HA = M.kette(M.ort(CX,74,CZ),M.rz(.035*Math.sin(h.t*.8)),M.ort(0,CY-74,0));
        leg(h,T(h,'st',() => { const g = neu(); rohr(g,[[0,62,-2,4.6],[2,40,0,3],[0,16,2,3.4],[0,4,4,7]],(u,v) => (v*5)%1 < .3 ? '#5e5142' : '#8d7f69',18,9,0); return g; }),HA,{linie:1.6});
        for (let i=0;i<6;i++){ const a = (i+.5)/6*TAU; leg(h,T(h,'f'+i,() => feld(i)),M.kette(HA,M.rx(.34),M.gr(s),M.rz(a),M.ry(.12+.95*zu),M.rz(-a)),{linie:1.3}); if (h.st > 3) leg(h,T(h,'f'+i,() => feld(i)),M.kette(M.ort(CX+132*s,22,-130),M.rz(.03*Math.sin(h.t*.7+2)),M.rx(.34),M.ry(-.3),M.gr(s*.5),M.rz(a),M.ry(.12+.95*zu),M.rz(-a)),{linie:1.1}); }
        volk(h,'w1',[{x:0,z:0}]); },
      platz:(h,{zahl,q,xl,xr}) => { const s = gs(h)*[.55,.72,.86,.95,1][h.st-1]*.98, L = [], n1 = Math.round(zahl*.3), n2 = Math.round(zahl*.16), c = Math.cos(.34), e = Math.sin(.34), auf = (x,y,d) => [CX+x*s,CY+(y*c-d*e)*s,CZ+(y*e+d*c)*s];
        for (let i=0;i<n1;i++){ const a = i*2.4+.6, r = i%3 === 2 ? 40 : 72; L.push({P:auf(Math.cos(a)*r*1.05,Math.sin(a)*r*.8,17),f:[Math.cos(a+1.9),Math.sin(a+1.9)*c,Math.sin(a+1.9)*e],n:[0,-e,c],q:q*.88,ko:.05*i,...(i%3 === 0 ? {akt:'grab',takt:.35,pause:.4} : {})}); }
        for (let i=0;i<n2;i++) L.push({P:[mix(xl+36,xr-30,[.16,.8,.93,.05][i%4]),[60,74,72,56][i%4],-116],f:[i%2 ? -1 : 1,.05,0],n:[0,1,.2],q:q*.92,ko:false});
        const U = [[.12,-26,.4],[.3,-52,2.6],[.52,-22,-.3],[.7,-44,3.4],[.88,-28,2.7],[.2,-104,.7],[.8,-112,3.6],[.44,-150,-1.2],[.62,-86,1.9],[.94,-150,4]]; for (let i=0;L.length<zahl;i++){ const [u,Q,ry] = U[i%10]; L.push({x:mix(xl+22,xr-22,u)+(i > 9 ? 16 : 0),z:Q,q:q*(1+.1*zz(i,3)),ry,ko:.06*i,...(i%4 === 1 ? {akt:'trag'} : {})}); }
        return L; }}); }

  // ---- TEUFLISCHER EISENKÄFER: der gespaltene Achat. Zwei Hälften eines riesigen Steins, dazwischen eine Gasse. Sie fahren zusammen, die Käfer halten sie auf
  { const T = teil('oa'), B1 = ['#f4e9dc','#c9622c','#f0c492','#8a3d22','#fff6ea','#7c6f92','#e59a5c','#5a4a6c'], CX = 22, CZ = -112;
    const haelfte = (v,R) => { const g = neu(), f = a => 1+.07*Math.sin(a*3+v)+.045*Math.sin(a*7+v*2); gitter(g,(u,w) => { const a = w*TAU, r = R*u*f(a); return [v*(u < .34 ? 16*(1-u/.34)-6*Math.abs(((w*22)%1)-.5)*2*(u > .06 ? 1 : 0) : 2*Math.sin(u*9)),Math.sin(a)*r*.92,Math.cos(a)*r]; },44,110,(u,w) => { const a = w*TAU, k = u*13+.55*Math.sin(a*3+v)+.25*Math.sin(a*9); return u < .3+.05*Math.sin(w*TAU*5) ? ((w*22+u*3)%1 < .5 ? '#e9f1ff' : (w*22+u*3)%1 < .75 ? '#a9bfe4' : '#7f98cc') : u > .93 ? '#4c4452' : B1[Math.floor(k)%8]; }); gitter(g,(u,w) => { const a = w*TAU, b = u*Math.PI*.5, r = R*Math.cos(b)*f(a); return [v*R*.78*Math.sin(b)*(1+.06*Math.sin(a*5+u*6)),Math.sin(a)*r*.92,Math.cos(a)*r]; },26,60,(u,w) => { const k = zz(Math.floor(w*17+u*3),Math.floor(u*7)); return k > .7 ? '#6f6672' : k > .3 ? '#5b525f' : '#494150'; }); return g; };
    const lage3 = (h,v,zu) => { const s = gs(h), R = 74*s; return M.kette(M.ort(CX+v*(66-50*zu)*s,h.bodY(CX,CZ)+R*.62,CZ+(v < 0 ? 4 : -12)),M.ry(v < 0 ? -.62+.32*zu : .5-.25*zu),M.rz(v*(-.1+.05*zu))); };
    ORT('achat','achatO','groß',22,{dichte:.7,stoff:ruhig('achat',['#2b2430','#3d3543','#483f4f','#544a5b']),
      fest:(h,D) => { const S = h.sam(D,{linie:1.7}), s = gs(h);
        // Splitter liegen dort, wo der Stein aufgebrochen ist, Bergkristalle wachsen aus der Rückwand
        gruppe(h,CX,-60,22,120*s,44,6,(x,y,z,k,q) => { const g = neu(); stein(g,[0,1,0],q(3,9),[B1[k%8],'#5b525f'][k%2],k,.55); pl(S,g,M.ort(x,y,z)); });
        for (const [u,z,l,n] of [[.05,-150,62,.25],[.1,-128,40,-.2],[.93,-160,70,-.3],[.98,-134,42,.15],[.87,-178,46,.1]]){ const x = mix(h.w.xl,h.w.xr,u), g = neu(); rohr(g,[[0,-6,0,9*s],[0,l*.78*s,0,8*s],[0,l*s,0,.5]],(a,v) => Math.floor(v*6)%3 === 0 ? '#f3f8ff' : Math.floor(v*6)%3 === 1 ? '#b9cbe6' : '#8ea4c8',10,6,0); pl(S,g,M.ort(x,h.bodY(x,z),z),M.rz(n)); }
        S.ab(); },
      leben:h => { const z = zeit(h), s = gs(h), zit = z > 4.3 && z < 5.6 ? .018*Math.sin(z*34) : 0, zu = puls(3.5,4.3,5.6,5.95,z)+zit;
        for (const v of [-1,1]) leg(h,T(h,'h'+v,() => haelfte(v,74)),M.kette(lage3(h,v,zu),M.gr(s)),{linie:2.2});
        volk(h,'k4',[{x:0,z:0}]); h.ruck = 1.6*puls(4.25,4.32,4.4,4.8,z)*(.5+.5*Math.sin(z*34))+2*puls(5.85,5.95,6.05,6.5,z)*(.5+.5*Math.sin(z*30)); },
      platz:(h,{zahl,q,xl,xr}) => { const s = gs(h), R = 74*s, L = [], y = h.bodY(CX,CZ)+R*.62;
        // in der Gasse, oben auf beiden Buckeln, dann ringsum
        const G = [[-6,-58,1.35],[8,-88,-1.7],[-2,-122,1.5],[6,-28,-1.45]]; for (let i=0;i<G.length && L.length<zahl;i++) L.push({x:CX+G[i][0]*s,z:G[i][1],q:q*.92,ry:G[i][2],ko:.04*i,...(i < 2 ? {akt:'grab',takt:.3,pause:.45} : {})});
        for (const [v,a,b] of [[-1,.55,1.5],[1,.62,1.62],[-1,.95,1.15]]) if (L.length < zahl && h.st > 2){ const p = [v*R*.78*Math.sin(a),Math.sin(b)*R*Math.cos(a)*.92,Math.cos(b)*R*Math.cos(a)], m = lage3(h,v,0), P = M.pkt(m,p), n = V.norm(M.ri(m,[p[0]/.6,p[1],p[2]])); if (P[1] < 74) L.push({P,f:[-v,0,.5],n,q:q*.85,ko:false}); }
        const U = [[.07,-20,.35],[.2,-46,2.7],[.33,-18,-.2],[.66,-20,3.3],[.8,-44,.4],[.93,-22,2.8],[.08,-84,.6],[.95,-78,3.5],[.18,-150,-.4],[.84,-128,3.7],[.5,-176,-1.5],[.72,-172,-2.2],[.27,-178,-.9]]; for (let i=0;L.length<zahl;i++){ const [u,Q,ry] = U[i%13]; L.push({x:mix(xl+24,xr-24,u),z:Q,q:q*(.94+.12*zz(i,3)),ry,ko:.05*i}); }
        return L; }}); }

  // ---- BALKENSCHRÖTER: der Irrgarten. Aus einem Balken herausgefressene Gänge, die Holzwände stehen noch. Ein Käfer schiebt ein ganzes Wandstück weiter
  { const T = teil('ob'), HO = ['#d9b27a','#c2965c','#e8c892'], WA = [[[-.97,-150],[-.7,-138],[-.5,-150],[-.28,-140]],[[-.72,-138],[-.74,-104],[-.6,-88],[-.34,-92]],[[-.34,-92],[-.3,-66],[-.46,-54]],[[-.98,-70],[-.8,-60],[-.76,-38]],[[-.1,-176],[-.06,-134],[.1,-118],[.32,-126]],[[.12,-118],[.1,-88],[-.06,-74],[-.04,-52]],[[.32,-162],[.52,-150],[.56,-112],[.4,-92]],[[.78,-184],[.76,-142],[.96,-126]],[[.62,-84],[.8,-92],[.84,-62],[.66,-46]],[[.2,-58],[.36,-48],[.48,-60]]], SCH = 5;
    const wand2 = (P,hoch,sd) => { const g = neu(), n = P.length, at = u => { const q = Math.min(n-1.0001,u*(n-1)), i = Math.floor(q), f = q-i, g2 = f*f*(3-2*f); return [mix(P[i][0],P[i+1][0],f),mix(P[i][1],P[i+1][1],g2)]; }; gitter(g,(u,v) => { const uu = kl((u-.04)/.92,0,1), e = Math.sqrt(kl(Math.min(u,1-u)/.05,0,1)), [x,z] = at(uu), [x2,z2] = at(Math.min(1,uu+.02)), [x1,z1] = at(Math.max(0,uu-.02)), l = Math.hypot(x2-x1,z2-z1) || 1, nx = -(z2-z1)/l, nz = (x2-x1)/l, a = v*TAU, d = 9*(1+.18*Math.sin(uu*21+sd))*Math.max(.02,e), c = Math.cos(a), s = Math.sin(a), H = hoch*(1+.09*Math.sin(uu*6+sd)); return [x+nx*d*Math.sign(c)*Math.pow(Math.abs(c),.45),H*(.5+.5*Math.sign(s)*Math.pow(Math.abs(s),.45)),z+nz*d*Math.sign(c)*Math.pow(Math.abs(c),.45)]; },n*16,28,(u,v) => { const s = Math.sin(v*TAU); return s > .8 ? ((u*n*5+Math.sin(v*40))%1 < .24 ? '#b98a50' : '#f8e6bf') : Math.hypot(((u*n*3.1+zz(Math.floor(s*2+5),sd|0))%1)-.5,((s+1)*2.1%1)-.5) < .2 ? '#6b4522' : (s*2.4+.25*Math.sin(u*26+sd)+3)%1 < .2 ? '#8f6233' : HO[Math.floor(u*n*2+sd)%3]; }); return g; };
    const um = h => ([u,z]) => [20+u*(h.w.xr-h.w.xl)*.5,z], hoehe = P => { const z = P.reduce((a,p) => a+p[1],0)/P.length; return kl(mix(17,88,(-z-40)/125),15,92); };
    ORT('buche','bucheO','groß',20,{dichte:.6,stoff:(x,y,TT,h) => { const q = RAUM_ART.bucheV.stoff(x,y,TT,h); if (TT <= 0) return q; const un = y-h.boden(x) < 74, f = Math.sin((un ? x*.12+y*.03 : y*.16+x*.02)+3*h.sn(x/70,y/60,3)); return [4*f,un ? (f > .75 ? '#7d5630' : f < -.6 ? '#936a3e' : '#8a6238') : f > .7 ? '#54361f' : f < -.5 ? '#6d4a2c' : '#634226']; },
      fest:(h,D) => { const S = h.sam(D,{linie:1.8}), n = [3,5,7,9,10][h.st-1], s = Math.max(.7,gs(h)); WA.forEach((P,i) => { if (i === SCH || i >= n) return; const Q = P.map(um(h)), z = Q[0][1]; pl(S,wand2(Q,hoehe(P)*s,i*1.7),M.kette(M.ort(0,h.bodY(0,0)-5,0),[1,0,0,0,0,1,0,0,0,-74/200,1,0,0,0,0,1])); });
        // Fraßmehl häuft sich an den Wänden, Späne liegen in den Gängen
        gruppe(h,20,-90,46,200,84,12,(x,y,z,k,q) => { const g = neu(); rohr(g,[[-q(3,8),1,0,.8],[0,q(2,5),1,2],[q(3,8),1,2,.7]],['#f3dcae','#d9b27a','#fff0cf'][k%3],7,5,0); pl(S,g,M.ort(x,y,z),M.ry(k*2.1)); });
        for (const [u,z,r] of [[-.86,-112,15],[.02,-150,13],[.9,-104,14],[-.2,-36,9]]){ const [x] = um(h)([u,z]), g = neu(); gitter(g,(a,v) => { const w = v*TAU, q = r*(1-a)*(1+.1*Math.sin(w*4+u)); return [Math.cos(w)*q*1.3,r*.62*Math.sin(a*1.57),Math.sin(w)*q]; },12,24,(a,v) => zz(Math.floor(a*9),Math.floor(v*18)) > .6 ? '#fff0cf' : '#e6c68e'); pl(S,g,M.ort(x,h.bodY(x,z)-1,z)); }
        S.ab(); },
      leben:h => { const z = zeit(h), k = wei(3.8,5.3,z)*(1-wei(7,8.4,z)), P = WA[SCH].map(um(h)); if (h.st > 2) leg(h,T(h,'sw'+h.st,() => wand2(P,hoehe(WA[SCH]),4)),M.kette(M.ort(46*k,h.bodY(0,0)-5,0),[1,0,0,0,0,1,0,0,0,-74/200,1,0,0,0,0,1]),{linie:1.8});
        if (k > .02 && k < .98) for (let i=0;i<4;i++) h.puff && h.puff(P[i][0]+46*k+12,h.bodY(0,P[i][1])+5,P[i][1]+4,7+4*zz(i,2),.4,'#f3dcae'); h.k5 = k;
        volk(h,'g0',[{x:0,z:0}]); h.ruck = .9*puls(3.9,4.1,5.1,5.4,z)*(.5+.5*Math.sin(z*26)); },
      platz:(h,{zahl,q}) => { const f = um(h), U = [[-.12,-84,0,1],[-.55,-116,.2],[.3,-98,3.0],[-.62,-66,-.3],[.24,-30,2.9],[-.36,-26,.2],[.68,-112,-1.5],[-.88,-24,.4],[.88,-32,2.8],[-.16,-112,1.4],[.44,-176,.2],[-.45,-172,3.1],[.56,-26,3.2],[-.9,-94,1.3],[.72,-68,2.6],[.2,-146,.1],[.88,-160,1.6],[-.82,-178,-.1],[0,-24,.1],[.46,-74,-.4]];
        return U.slice(0,zahl).map(([u,Q,ry,sch],i) => { const [x] = f([u,Q]); return {x:x+(sch ? 46*(h.k5 || 0) : 0),z:Q,q:q*(.92+.12*zz(i,3)),ry,ko:sch ? 0 : false,...(i%4 === 2 ? {akt:'grab',takt:.3,pause:.35} : {})}; }); }}); }
})();

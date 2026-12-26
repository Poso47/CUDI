// Baustelle, dritte Fassung: Ameisen tragen Futter heran, kauen es, streichen es aus, und daraus wächst ein Stück des Raums. Stück für Stück von der Wand nach innen.
// Alle Stücke sind aus dem fertigen Raumbild geschnitten. Darum gilt es für jede Art, Kreuzung, Mutation, Lager und Brutstätte
const kl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), weichT=t=>t*t*(3-2*t), feder=t=>t<=0?0:t>=1?1:1+2.4*Math.pow(t-1,3)+1.4*Math.pow(t-1,2), H3=(a,b)=>hash2(a,b,23);
function stuecke(c,id){ const N=c.nest,T=[]; for(let i=0;i<N.rv.length;i++) if(N.rv[i]===id) T.push(i); const S=new Set(T),P=[];
  for(const i of T){ const x=i%NW,y=(i/NW)|0; for(let k=0;k<3;k++){ const hoch=(x+y)%2, a=hoch?[[.27,.2],[.75,.45],[.3,.74]][k]:[[.25,.45],[.72,.2],[.7,.76]][k]; P.push([x+a[0]+(H3(i,k)-.5)*.16,y+a[1]+(H3(i,k+9)-.5)*.16,i]); } }
  const rx=[...new Set(T.map(i=>i%NW))],ry=[...new Set(T.map(i=>(i/NW)|0))],x0=Math.min(...rx)-.25,x1=Math.max(...rx)+1.25,y0=Math.min(...ry)-.25,y1=Math.max(...ry)+1.25;
  const E=P.map((p,n)=>{ let V=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]; for(let m=0;m<P.length;m++) if(m!==n){ const q=P[m],mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,nx=q[0]-p[0],ny=q[1]-p[1],d=v=>(v[0]-mx)*nx+(v[1]-my)*ny,O=[]; for(let k=0;k<V.length;k++){ const A=V[k],B=V[(k+1)%V.length],da=d(A),db=d(B); if(da<=0) O.push(A); if((da<0)!==(db<0)){ const t=da/(da-db); O.push([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t]); } } V=O; }
    const wand=(x,y)=>!inNest(x,y)||N.t[nIdx(x,y)]!==0; let w=9; for(let dy=-3;dy<4;dy++)for(let dx=-3;dx<4;dx++){ const X=Math.floor(p[0])+dx,Y=Math.floor(p[1])+dy; if(wand(X,Y)) w=Math.min(w,Math.hypot(Math.max(X-p[0],0,p[0]-X-1),Math.max(Y-p[1],0,p[1]-Y-1)*(Y>p[1]?.55:1.5))); }
    return {x:p[0],y:p[1],V,ord:w+H3(p[2],n%3+31)*.22,s:n}; });
  E.sort((a,b)=>a.ord-b.ord); return E; }
const BAUST=[{z:1,sp:'rufa'},{z:2,sp:'oeco'}];
function form(E,X,Y,g=1,e=.04){   // unregelmäßiger Rand, leicht gewölbt
  const p=new Path2D(),V=E.V.map(([a,b])=>[E.x+(a-E.x)*g,E.y+(b-E.y)*g]),n=V.length, ru=.3, z=(A,B,t)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];   // runde Ecken, leicht gewellte Kanten
  V.forEach((A,k)=>{ const B=V[(k+1)%n],D=V[(k+2)%n],a=z(A,B,ru),b=z(A,B,1-ru),c=z(B,D,ru),m=z(a,b,.5),w=(H3(E.s*7+k,3)-.5)*e*1.6; if(!k) p.moveTo(X(a[0]),Y(a[1])); p.quadraticCurveTo(X(m[0]+w),Y(m[1]+w),X(b[0]),Y(b[1])); p.quadraticCurveTo(X(B[0]),Y(B[1]),X(c[0]),Y(c[1])); }); p.closePath(); return p; }
// plan: jede Ladung hat Ameise, Abholzeit, Ankunft und Fertigzeit
function bauplan(c,L,Z0,Z1){ const {ts,ox,oy}=L,q=c.chambers[0],lager=[q.gx+.35,q.gy+1.9],A=[],W=[]; let nr=0;
  for(const B of BAUST){ const id=c.rev.deck.indexOf(B.sp)+1,E=stuecke(c,id),n=4,dau=(Z1-Z0-1.6)/E.length*n; E.forEach((e,k)=>{ const a=k%n,ab=Z0+Math.floor(k/n)*dau+a/n*dau; e.ab=ab; e.an=ab+dau*.42; e.zu=e.an+dau*.2; e.id=id; e.wer=nr+a; W.push(e); }); B.E=E; B.id=id; for(let a=0;a<n;a++) A.push({nr:nr+a,L:E.filter((e,k)=>k%n===a),sp:B.sp,dau}); nr+=n; }
  return {A,W,lager}; }
const mitte=(L,q)=>[q.gx+1+0,q.gy+2.55];
function weg(c,a,b,t){ const q=c.chambers[0],K=[a]; const mx=q.gx+1+(b[0]>q.gx+1?.35:-.35); K.push([mx,q.gy+2.35]); K.push(b); const D=[0]; for(let i=1;i<K.length;i++) D.push(D[i-1]+Math.hypot(K[i][0]-K[i-1][0],K[i][1]-K[i-1][1])); const g=D[D.length-1]*t; let i=1; while(i<K.length-1&&D[i]<g) i++; const u=(g-D[i-1])/((D[i]-D[i-1])||1); return [K[i-1][0]+(K[i][0]-K[i-1][0])*u,K[i-1][1]+(K[i][1]-K[i-1][1])*u,Math.atan2(K[i][1]-K[i-1][1],K[i][0]-K[i-1][0]),g]; }
function bauBild(c,L,Pl,t,ende){ const {ts,ox,oy}=L,X=x=>ox+x*ts,Y=y=>oy+y*ts,q=c.chambers[0],u=ts/NB,x=ctx; x.save(); x.save(); if(NEST.p){ x.translate(ox,oy); x.scale(u,u); x.clip(NEST.p); x.scale(1/u,1/u); x.translate(-ox,-oy); } x.lineJoin=x.lineCap='round';
  const aus=1-kl((t-ende)/.9);
  for(const B of BAUST){ const r=raumBild(c,B.id),b=r.b,da=B.E.filter(e=>t>=e.an); if(!aus) continue; x.globalAlpha=aus;
    // geplante Fläche: Ameisen haben den Umriss mit Kieseln belegt
    // Schatten unter allem, was schon steht
    for(const e of da){ const g=kl((t-e.an)/.45); if(g<1) continue; x.save(); x.translate(ts*.05,ts*.09); x.fillStyle='rgba(38,14,4,.42)'; x.fill(form(e,X,Y,1.03)); x.restore(); }
    for(const e of da){ const d=t-e.an, brei=weichT(kl(d/.3)), hoch=feder(kl((d-.22)/.42)), trocken=kl((d-.7)/2.6);
      // Futterbrei wird ausgestrichen
      if(hoch<1||trocken<1){ const p=form(e,X,Y,.25+.84*brei,.09); x.fillStyle=mixC('#f0a92c','#7a4418',trocken); x.fill(p); x.strokeStyle='#4a1f08'; x.lineWidth=ts*.035; x.stroke(p); if(d<.5){ x.save(); x.clip(p); x.fillStyle='rgba(255,232,140,.75)'; x.beginPath(); x.ellipse(X(e.x)-ts*.06,Y(e.y)-ts*.08,ts*.16*brei,ts*.07*brei,-.5,0,6.283); x.fill(); x.restore(); } }
      if(hoch<=0) continue; const kip=(1-hoch)*(H3(e.s,77)<.5?-.9:.9), g=.35+.65*hoch, heb=Math.max(0,1-kl((d-.22)/.42))*ts*.2, p=form(e,X,Y,.98+.13*trocken);
      x.save(); x.translate(X(e.x),Y(e.y)-heb); x.rotate(kip); x.scale(g,g*(1-.35*Math.abs(kip))); x.translate(-X(e.x),-Y(e.y));
      x.save(); x.translate(0,ts*.045); x.fillStyle=mixC(r.c0,'#241008',.72); x.fill(p); x.restore();   // Dicke des Stücks
      x.save(); x.clip(p); x.drawImage(r.t,X(b.x),Y(b.y),b.w*ts,b.h*ts); x.translate(-ts*.02,-ts*.035); x.strokeStyle=`rgba(255,246,214,${.42*(1-trocken)})`; x.lineWidth=ts*.07; x.stroke(p); x.restore();
      x.strokeStyle='#24100a'; x.lineWidth=ts*(.04+.012*H3(e.s,61)); x.globalAlpha=aus*(1-.86*trocken); x.stroke(p); x.restore(); x.globalAlpha=aus;
      if(d>.55&&d<1.15){ const k=(d-.55)/.6; x.globalAlpha=(1-k)*.9; for(let m=0;m<6;m++){ const w=m*1.05+e.s, R=ts*(.2+k*.34); x.fillStyle=m%2?'#d9b07a':'#a87444'; x.beginPath(); x.arc(X(e.x)+Math.cos(w)*R*1.1,Y(e.y)+Math.sin(w)*R*.7-ts*.1*Math.sin(k*3.1),ts*.045*(1.2-k),0,6.283); x.fill(); } x.globalAlpha=aus; } }
    // Einrichtung springt zum Schluss Stück für Stück hoch
    const e0=B.E[Math.floor(B.E.length*.72)].an; if(t>e0&&t<ende+.9){ const M=6; for(let m=0;m<M;m++){ const o=feder(kl((t-e0-m*.34)/.5)); if(o<=0) continue; const sx=b.w*NB*m/M,sw=b.w*NB/M,fu=Y(b.y+b.h-1); x.save(); x.translate(0,fu); x.scale(1,o); x.translate(0,-fu); x.drawImage(r.d,sx,0,sw,r.d.height,X(b.x)+sx/NB*ts,Y(b.y),sw/NB*ts+.5,b.h*ts); x.restore(); } }
  }
  x.restore();
  // Ameisen: holen, tragen, kauen, zurück
  const ALL=Pl.A.map(A=>{ const e=A.L.find(e=>t<e.ab+A.dau)||A.L[A.L.length-1], d=t-e.ab, holen=[Pl.lager[0]-.1+((A.nr*3)%7-3)*.24,Pl.lager[1]+.32+((A.nr*5)%3)*.3], um=(()=>{ const w=Math.atan2(e.y-(q.gy+2.35),e.x-(q.gx+1)); return [e.x-Math.cos(w)*.46,e.y-Math.sin(w)*.34]; })(), W=e.an-e.ab, arb=e.zu-e.an, letzte=e===A.L[A.L.length-1];
    let p,akt='lauf',last=false,k2=0; const spur=(z,u)=>{ const p=weg(c,holen,um,u), s=Math.sin(Math.PI*u)*.24*z; return [p[0]-Math.sin(p[2])*s,p[1]+Math.cos(p[2])*s,p[2]]; };   // Hinweg rechts, Rückweg links
    if(d<0){ p=[...holen,-.4+A.nr*.5]; akt='ruhe'; } else if(d<W){ p=spur(1,kl(d/W)); last=true; } else if(d<W+arb){ p=[...um,Math.atan2(e.y-um[1],e.x-um[0])]; akt='grab'; k2=(d-W)/arb; } else { const k=kl((d-W-arb)/(A.dau-W-arb)); p=spur(-1,1-(letzte?Math.min(k,.3+.08*A.nr):k)); p[2]+=Math.PI; if(letzte&&k>.3+.08*A.nr) akt='ruhe'; }
    return {A,p,akt,last,k2}; });
  for(let n=0;n<5;n++) for(let a=0;a<ALL.length;a++) for(let b=a+1;b<ALL.length;b++){ const P=ALL[a].p,Q=ALL[b].p,dx=Q[0]-P[0]||.01,dy=(Q[1]-P[1])*1.15,d=Math.hypot(dx,dy); if(d<.66){ const f=(.66-d)/d*.5; const fa=ALL[a].akt==='grab'?.2:1,fb=ALL[b].akt==='grab'?.2:1; P[0]-=dx*f*fa; P[1]-=dy*f*fa*.8; Q[0]+=dx*f*fb; Q[1]+=dy*f*fb*.8; } }
  for(const o of ALL){ o.p[1]=kl(o.p[1],q.gy+2.3,q.gy+3.75); }
  ALL.sort((a,b)=>a.p[1]-b.p[1]);
  for(const {A,p,akt,last,k2} of ALL){ const px=X(p[0]),py=Y(p[1]),an=p[2]; x.fillStyle='rgba(40,14,4,.34)'; x.beginPath(); x.ellipse(px+ts*.03,py+ts*.12,ts*.33,ts*.14,0,0,6.283); x.fill();
    nestAnt('lasius',1,px,py,an,antLen('lasius')*ts*1.05,akt,akt==='grab'?t*2.6+A.nr*.3:akt==='ruhe'?t*.6+A.nr*.3:t*3.1+A.nr*.37);
    if(last){ const wo=ts*.47+Math.sin(t*19+A.nr)*ts*.015; klumpen([['leaf',px+Math.cos(an)*wo,py+Math.sin(an)*wo,A.nr]],ts*.17); }
    if(akt==='grab'&&k2<.6) klumpen([['leaf',px+Math.cos(an)*ts*.43,py+Math.sin(an)*ts*.43,A.nr]],ts*.17*(1-k2*1.3)); }
  // Stand: jede Ladung zählt
  for(const B of BAUST){ if(t>ende) continue; const n=B.E.filter(e=>t>=e.zu).length,l=B.E.reduce((m,e)=>e.zu<=t?Math.max(m,e.zu):m,-9),k=kl((t-l)/.3),T=B.E.map(e=>e.x),mx=X((Math.min(...T)+Math.max(...T))/2),my=Y(Math.min(...B.E.map(e=>Math.floor(e.y))))-ts*.34,gr=1+.22*Math.sin(Math.PI*k)*(l>0?1:0),txt=n+' / '+B.E.length; x.save(); x.translate(mx,my); x.scale(gr,gr); x.font=`900 ${ts*.38}px Grandstander,Fredoka,sans-serif`; x.textBaseline='middle'; x.textAlign='left'; x.lineJoin='round'; const tw=x.measureText(txt).width; klumpen([['leaf',-tw/2-ts*.2,-ts*.03,1]],ts*.15); x.lineWidth=ts*.12; x.strokeStyle='#2a1006'; x.strokeText(txt,-tw/2+ts*.04,0); x.fillStyle='#ffe9b0'; x.fillText(txt,-tw/2+ts*.04,0); x.restore(); }
  x.restore(); }

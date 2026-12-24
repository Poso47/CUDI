// Ruhige Räume: gleiche Orte und Wände wie in reviere.js, aber breite, unregelmäßige Übergänge und höchstens drei kleine Dinge je Raum.
// Ohne ctx.filter gebaut (Safari), damit dieselbe Rechnung später ins Spiel kann: Gewichte je Raum auf einem 2-px-Raster, dann weich hochskaliert.
(()=>{const {mix,lt,dk}=C1,TAU=6.283,{st,stein}=BT,G2=2;
const weichz=(A,w,h,r)=>{for(let n=0;n<3;n++){const B=new Float32Array(A.length);for(let y=0;y<h;y++){let s=0;for(let x=-r;x<=r;x++)s+=A[y*w+Math.max(0,Math.min(w-1,x))];for(let x=0;x<w;x++){B[y*w+x]=s/(2*r+1);s+=A[y*w+Math.min(w-1,x+r+1)]-A[y*w+Math.max(0,x-r)];}}for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=B[Math.max(0,Math.min(h-1,y))*w+x];for(let y=0;y<h;y++){A[y*w+x]=s/(2*r+1);s+=B[Math.min(h-1,y+r+1)*w+x]-B[Math.max(0,y-r)*w+x];}}}return A;};
const wolken=(w,h,z,seed)=>{const R=mulberry32(seed),A=new Float32Array(w*h);for(const [q,m] of[[z,.66],[z*.42,.34]]){const c=Math.ceil(w/q)+2,r=Math.ceil(h/q)+2,N=Array.from({length:c*r},R);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/q,v=y/q,i=u|0,j=v|0,f=(u-i)*(u-i)*(3-2*(u-i)),g=(v-j)*(v-j)*(3-2*(v-j)),n=(a,b)=>N[(j+b)*c+i+a];A[y*w+x]+=m*((n(0,0)*(1-f)+n(1,0)*f)*(1-g)+(n(0,1)*(1-f)+n(1,1)*f)*g);}}return A;};
const maske=(A,w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h);for(let i=0;i<A.length;i++)d.data[i*4+3]=Math.max(0,Math.min(1,f(A[i],i)))*255;x.putImageData(d,0,0);return c;};
const leer=f=>!f||f.toString()==='()=>{}'||f===PFL.wurzel;
window.raeume=o=>{const S=Object.assign({ox:2,oy:22,R:23.6,seed:6,W:844,H:390},o),{W,H,R:Q}=S,sw=Q*1.78,x=ctx,w=W/G2|0,h=H/G2|0;S.sw=sw;S.at=(c,r)=>[S.ox+(c+.5)*sw,S.oy+(r+.5)*sw];
 const F=S.felder,B=F.map(f=>BIO[f.k]),wer=new Map();F.forEach((f,i)=>f.z.forEach(z=>wer.set(z+'',i)));const da=(c,r)=>wer.has(c+','+r),zu=(c,r,i)=>wer.get(c+','+r)===i;
 // Gewicht je Raum: eigene Felder weichzeichnen, mit Wolken verziehen, normieren
 const roh=F.map(f=>{const A=new Float32Array(w*h);for(const [c,r] of f.z){const x0=Math.round((S.ox+c*sw)/G2),x1=Math.round((S.ox+(c+1)*sw)/G2),y0=Math.round((S.oy+r*sw)/G2),y1=Math.round((S.oy+(r+1)*sw)/G2);for(let y=Math.max(0,y0);y<Math.min(h,y1);y++)for(let q=Math.max(0,x0);q<Math.min(w,x1);q++)A[y*w+q]=1;}return A;});
 const alle=new Float32Array(w*h);roh.forEach(A=>A.forEach((v,i)=>alle[i]+=v));
 const form=weichz(alle.slice(),w,h,3),NF=wolken(w,h,17,S.seed+90);for(let i=0;i<form.length;i++)form[i]+=(NF[i]-.5)*.2;
 const G=roh.map((A,k)=>{const g=weichz(A,w,h,Math.round(sw*.56/G2)),N=wolken(w,h,sw*.55/G2,S.seed*13+k*7);for(let i=0;i<g.length;i++){const v=g[i],e=4*v*(1-v);g[i]=Math.pow(Math.max(0,Math.min(1,v+(N[i]-.5)*.85*e)),1.6);}return g;});
 const S0=new Float32Array(w*h);G.forEach(g=>g.forEach((v,i)=>S0[i]+=v));
 // 1. Der Baustoff des Raums wächst unregelmäßig in die Erde hinein
 const NE=wolken(w,h,sw*.42/G2,S.seed+40);F.forEach((f,i)=>{const L=B[i];if(!i||!L.w)return;const A=weichz(roh[i].slice(),w,h,Math.round(sw*.3/G2)),[t,y]=cvs(W,H),b=kasten(S,f,sw*1.2);L.w(y,b[0],b[1],b[2],b[3],mulberry32(S.seed*7+i),Q);y.fillStyle=C(mix(L.b[1],'#4a2818',.55),.52);y.fillRect(b[0],b[1],b[2],b[3]);y.globalCompositeOperation='destination-in';y.imageSmoothingEnabled=true;y.drawImage(maske(A,w,h,(v,k)=>(v+(NE[k]-.5)*.5-.1)*1.9),0,0,W,H);x.save();x.beginPath();x.rect(0,S.oben||40,W,H);x.clip();x.globalAlpha=.58;x.drawImage(t,0,0,W,H);x.restore();});
 // 2. Umriss: eine Form für das ganze Nest, dunkler weicher Rand
 const mk=maske(form,w,h,v=>(v-.5)*7+.5),tint=c=>{const [k,y]=cvs(W,H);y.drawImage(mk,0,0,W,H);y.globalCompositeOperation='source-in';y.fillStyle=c;y.fillRect(0,0,W,H);return k;},ring=(k,r,a,dy=0)=>{const [t,y]=cvs(W,H);for(let i=0;i<20;i++)y.drawImage(k,Math.cos(i*.314)*r,Math.sin(i*.314)*r+dy,W,H);x.save();x.globalAlpha=a;x.drawImage(t,0,0,W,H);x.restore();};S.mk=mk;
 const du=tint('#1c0c06');ring(du,7,.22,3);ring(du,4.2,.8);
 // 3. Wände und Böden je Raum zeichnen, dann nach Gewicht mischen
 const [gk,gy]=cvs(W,H),[rk,ry]=cvs(W,H),vor=new Float32Array(w*h),L0=laeufe(S,da);
 F.forEach((f,i)=>{const L=B[i],[t,y]=cvs(W,H),b=kasten(S,f,sw*1.1);L.w(y,b[0],b[1],b[2],b[3],mulberry32(S.seed*7+i),Q);y.fillStyle=C(mix(L.b[0],L.b[1],.55),L.ruhe??.32);y.fillRect(b[0],b[1],b[2],b[3]);
  L0.forEach(q=>{if(q.x1<b[0]||q.x0>b[0]+b[2]||q.y<b[1]||q.y>b[1]+b[3]+9)return;boden(y,q,L,mulberry32(S.seed*5+i),Q,sw);});
  for(let k=0;k<vor.length;k++)vor[k]+=G[i][k];const m=maske(G[i],w,h,(v,k)=>vor[k]?v/vor[k]:0);y.globalCompositeOperation='destination-in';y.drawImage(m,0,0,W,H);gy.drawImage(t,0,0,W,H);
  const [r,p]=cvs(W,H);p.fillStyle=mix(L.b[0],'#a8704a',.55);p.fillRect(0,0,W,H);p.globalCompositeOperation='destination-in';p.drawImage(m,0,0,W,H);ry.drawImage(r,0,0,W,H);});
 const [ra,rb]=cvs(W,H);for(let i=0;i<20;i++)rb.drawImage(mk,Math.cos(i*.314)*1.7,Math.sin(i*.314)*1.7,W,H);rb.globalCompositeOperation='source-in';rb.drawImage(rk,0,0,W,H);x.drawImage(ra,0,0,W,H);
 // 4. Höchstens drei Dinge: Nestzeichen, eine Pflanze, ein Ding in der Ecke gegenüber
 const RO=mulberry32(S.seed+3);F.forEach((f,i)=>{const L=B[i];if(!i)return;if(L.mitte)L.mitte(gy,...kasten(S,f,0),Q,RO);
  const bo=f.z.filter(([c,r])=>!da(c,r+1)),de=f.z.filter(([c,r])=>!da(c,r-1)),mi=f.z.reduce((s,z)=>s+z[0],0)/f.z.length,ab=(a,b)=>Math.abs(a[0]-b[0])*1.2+Math.abs(a[1]-b[1]),s=Q*1.05,weg=[];
  const nimm=(K,frei,wo)=>{const M=K.filter(z=>weg.every(q=>Math.abs(z[0]-q[0])>1.1||Math.abs(z[1]-q[1])>1)&&!(S.leer&&S.leer(z)));M.sort(wo);const z=M[0];if(z)weg.push(z);return z;},stell=(fn,z,oben,q)=>{if(!fn||!z)return;const [a,b]=S.at(...z);fn(gy,a+(RO()-.5)*Q*.3,oben?b-sw*.5-1:b+sw*.5-3,s*q,RO);};
  if(L.nest){const U=[];for(const [c,r] of (L.oben?de:bo).slice().sort((p,q)=>p[1]-q[1]||p[0]-q[0])){const u=U[U.length-1];if(u&&u[1]===r&&u[0]+u[2]===c)u[2]++;else U.push([c,r,1]);}U.sort((p,q)=>q[2]-p[2]);const u=U[0];if(u){const z=[u[0]+(u[2]-1)/2,u[1]];weg.push(z);stell(L.nest,z,L.oben,u[2]>1?1.22:.8);}}
  const st2=(L.st||[]).filter(q=>!leer(q)),ha=(L.ha||[]).filter(q=>!leer(q)),fern=(p,q)=>{const n=weg[0]||[mi,0];return ab(q,n)-ab(p,n)||p[0]-q[0];};
  if(st2[0])stell(st2[0],nimm(bo,1,fern),0,1.12);
  const gegen=(p,q)=>{const n=weg[weg.length-1]||[mi,0];return ab(q,n)-ab(p,n);};
  if(ha[0]&&!L.oben)stell(ha[0],nimm(de,1,gegen),1,1.05);else if(st2[1])stell(st2[1],nimm(bo,1,gegen),0,.98);});
 gy.globalCompositeOperation='destination-in';gy.drawImage(mk,0,0,W,H);x.drawImage(gk,0,0,W,H);
 // 5. Schatten unter der Decke, aus derselben Form
 const [sk,sy]=cvs(W,H);sy.fillStyle='rgba(28,8,4,.5)';sy.fillRect(0,0,W,H);sy.globalCompositeOperation='destination-out';sy.drawImage(maske(weichz(form.slice(),w,h,2),w,h,v=>(v-.42)*2.4),0,6,W,H);sy.globalCompositeOperation='destination-in';sy.drawImage(mk,0,0,W,H);x.drawImage(sk,0,0,W,H);return S;};
const kasten=(S,f,r)=>{const c=f.z.map(z=>z[0]),q=f.z.map(z=>z[1]),a=S.ox+Math.min(...c)*S.sw-r,b=S.oy+Math.min(...q)*S.sw-r;return [a,b,(Math.max(...c)-Math.min(...c)+1)*S.sw+r*2,(Math.max(...q)-Math.min(...q)+1)*S.sw+r*2];};
// Zusammenhängende Bodenstücke über Raumgrenzen hinweg
const laeufe=(S,da)=>{const Z=S.felder.flatMap(f=>f.z).filter(([c,r])=>!da(c,r+1)).sort((a,b)=>a[1]-b[1]||a[0]-b[0]),o=[];for(const [c,r] of Z){const q=o[o.length-1];if(q&&q.r===r&&q.c1===c-1)q.c1=c;else o.push({r,c0:c,c1:c});}return o.map(q=>({x0:S.ox+q.c0*S.sw,x1:S.ox+(q.c1+1)*S.sw,y:S.oy+(q.r+1)*S.sw,l:da(q.c0-1,q.r),re:da(q.c1+1,q.r)}));};
// Boden läuft zu offenen Seiten flach aus und steigt an Wänden etwas an
const boden=(y,q,L,R,s,w)=>{const n=Math.max(8,Math.round((q.x1-q.x0)/7)),P=[];for(let i=0;i<=n;i++){const u=q.x0+(q.x1-q.x0)*i/n,a=u-q.x0,b=q.x1-u,e=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};let h=w*(.27+Math.sin(u*.045)*.035+Math.sin(u*.11+2)*.02);h*=(q.l?e(a/w*1.15):1+.5*(1-e(a/w*1.6)))*(q.re?e(b/w*1.15):1+.5*(1-e(b/w*1.6)));P.push([u,q.y-h]);}
 y.save();y.beginPath();if(q.l)y.moveTo(q.x0+w*.5,q.y+10);else{y.moveTo(q.x0-9,q.y+10);y.lineTo(q.x0-9,P[0][1]);}P.forEach(p=>y.lineTo(...p));if(q.re)y.lineTo(q.x1-w*.5,q.y+10);else{y.lineTo(q.x1+9,P[n][1]);y.lineTo(q.x1+9,q.y+10);}y.closePath();const g=y.createLinearGradient(0,q.y-w*.36,0,q.y+4);g.addColorStop(0,mix(L.b[0],'#6a4028',.14));g.addColorStop(1,mix(L.b[1],'#4a2818',.3));y.fillStyle=g;y.fill();y.clip();if(L.tx)L.tx(y,q.x0-4,q.y-w*.24,q.x1-q.x0+8,q.y+4,R,s);y.restore();
 y.strokeStyle=C(lt(L.b[0],.35),.5);y.lineWidth=1.6;y.lineJoin='round';y.beginPath();P.forEach((p,i)=>i?y.lineTo(...p):y.moveTo(...p));y.stroke();};
})();

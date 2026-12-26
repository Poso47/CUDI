// Hochwasser, bewegte Probe: Regen läuft durch den Eingang und fließt nach Physik durch das Nest (fA, fB = zwei verschieden gebaute Nester)
// Zellen-Wasser: fallen, sonst Pegel in der Reihe ausgleichen. Rechnet überall gleich, taugt also fürs Online-Duell. Bilder: node fluss.mjs
if(nr[0]==='f'){const B=nr==='fB',x=ctx,TS=23;LY={ts:TS,ox:123,oy:50};
 if(B){for(const [a,b] of[[23,4],[24,4],[23,5],[24,5],[23,6],[24,6]])auf(a,b);auf(14,7);for(let b=7;b<10;b++)auf(13,b);for(let a=9;a<18;a++)for(let b=9;b<12;b++)auf(a,b);c.chambers[0].gx=23;c.chambers[0].gy=5;}
 zu();mal();const [GR,gx]=mkCv(1688,780);gx.drawImage(cv,0,0);const P=offen();
 const K=6,S=TS/K,gw=26*K,gh=14*K,M=new Float32Array(gw*gh),O=new Uint8Array(gw*gh),id=(i,j)=>j*gw+i;const [,tx]=mkCv(9,9);
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++)O[id(i,j)]=tx.isPointInPath(P,(i+.5)*S,(j+.5)*S)?1:0;for(let j=0;j<3;j++)for(let i=0;i<gw;i++)O[id(i,j)]=O[id(i,3)];
 let sp=[];for(let i=0;i<gw;i++)if(O[id(i,3)])sp.push(i);sp=sp.slice(1,-1);const mi=sp[sp.length>>1];
 const fest=(i,j)=>j+1>=gh||!O[id(i,j+1)]||M[id(i,j+1)]>.96;
 const schritt=ein=>{for(let q=-1;q<=1;q++)M[id(mi+q,0)]=min(1,M[id(mi+q,0)]+ein);
  for(let j=gh-2;j>=0;j--)for(let i=0;i<gw;i++){const a=id(i,j),b=a+gw;if(M[a]>0&&O[b]){const f=min(M[a],1-M[b]);if(f>0){M[a]-=f;M[b]+=f;}}}
  for(let j=gh-1;j>=0;j--)for(let i=0;i<gw;i++){if(!O[id(i,j)]||M[id(i,j)]<.02||!fest(i,j))continue;let u=i;while(u+1<gw&&O[id(u+1,j)]&&M[id(u+1,j)]>=.02&&fest(u+1,j))u++;let l=i,r=u,s=0;for(let k=i;k<=u;k++)s+=M[id(k,j)];const m0=s/(u-i+1);
   if(m0>.16){if(O[id(l-1,j)]){l--;s+=M[id(l,j)];}if(O[id(r+1,j)]){r++;s+=M[id(r,j)];}}const m=s/(r-l+1);for(let k=l;k<=r;k++){const a=id(k,j);M[a]+=(m-M[a])*.3;}i=u+1;}};
 const [KL,kx]=mkCv(gw,gh),[GL,gl]=mkCv(1688,780),I=kx.createImageData(gw,gh);
 const wasserBild=t=>{const F=new Float32Array(gw*gh),D=new Float32Array(gw*gh),L=new Float32Array(gw*gh);
  for(let i=0;i<gw;i++){let d=0;for(let j=0;j<gh;j++){const a=id(i,j);if(!O[a]){d=0;continue;}const m=M[a];if(m<.02){d=0;continue;}const f=fest(i,j);if(f){d++;F[a]=m;D[a]=d;}else{F[a]=min(1,.45+m*1.4);L[a]=1;d=0;}}}
  const F2=F.slice(),D2=D.slice(),L2=L.slice();for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const a=id(i,j);if(O[a])continue;let b=0;for(const [u,v] of[[-1,0],[1,0],[0,-1],[-2,0],[2,0],[0,-2]]){const p=i+u,q=j+v;if(p<0||q<0||p>=gw)continue;const e=id(p,q);if(O[e]&&F[e]>b){b=F[e];D2[a]=D[e];L2[a]=L[e];}}F2[a]=b;}
  for(let a=0;a<gw*gh;a++){I.data[a*4]=F2[a]*255;I.data[a*4+1]=min(255,D2[a]*9);I.data[a*4+2]=L2[a]*255;I.data[a*4+3]=255;}kx.putImageData(I,0,0);
  gl.setTransform(1,0,0,1,0,0);gl.globalCompositeOperation='source-over';gl.fillStyle='#000';gl.fillRect(0,0,1688,780);gl.imageSmoothingEnabled=true;gl.imageSmoothingQuality='high';gl.filter='blur(3.2px)';gl.drawImage(KL,LY.ox*2,LY.oy*2,gw*S*2,gh*S*2);gl.filter='none';
  const J=gl.getImageData(0,0,1688,780),d=J.data,q0=d.slice();
  for(let y=0,p=0;y<780;y++)for(let a=0;a<1688;a++,p+=4){const p1=q0[p+2]>70?p+4*Math.round(3.4*sin(y*.022-t*9)+1.6*sin(y*.061-t*15)):p,f=q0[p1]/255;if(f<.3){d[p+3]=0;continue;}const g=q0[p1+1]/255,l=q0[p1+2]/255;let R,G0,B0,A;
   if(f<.42){R=23;G0=10;B0=8;A=235;}else if(l>.5){const st=sin(a*.55+sin(a*.21)*3)+.7*sin((y-t*1250)*.035+a*.9);if(f<.52){R=58;G0=142;B0=168;}else if(st>.75){R=226;G0=250;B0=244;}else{R=104;G0=190;B0=202;}A=240;}
   else if(f<.6&&g<.14){R=222;G0=248;B0=240;A=245;}else{const k=min(1,g*1.25),w=sin(a*.018+t*1.6+sin(y*.05+t)*1.4)*sin(y*.045-t*.7+a*.006);R=70-56*k;G0=164-110*k;B0=184-96*k;if(w>.72){R+=26;G0+=34;B0+=30;}A=208+34*k;}
   d[p]=R;d[p+1]=G0;d[p+2]=B0;d[p+3]=A;}
  gl.putImageData(J,0,0);};
 const spr=[],pegel=(a,j0)=>{const i=min(gw-1,max(0,((a-LY.ox)/S)|0));for(let j=j0;j<gh;j++){const e=id(i,j);if(!O[e])break;if(M[e]>.3&&fest(i,j))return LY.oy+(j+1-M[e])*S;}return 1e9;};
 const E=[X(13.5),Y(-1.2)],weg=(xs,ys)=>[[X(xs),Y(ys)],[X(xs),Y(4.55)],[X(13.1),Y(4.45)],[X(13.35),Y(3)],E];
 const lauf=[[8.3,6.4,.5],[9.6,6.45,1.0],[10.7,6.3,1.6],[10.3,6.45,2.4],[8.8,6.4,3.3],[9.9,6.4,4.2]].map(([a,b,s])=>({w:weg(a,b),s}));
 const auf_=(w,l)=>{for(let i=0;i<w.length-1;i++){const [a,b]=w[i],[u,v]=w[i+1],q=hypot(u-a,v-b);if(l<=q)return [a+(u-a)*l/q,b+(v-b)*l/q,atan2(v-b,u-a)];l-=q;}return null;};
 const DAUER=11,FPS=30;let regen=0;
 const text=B?['Gut gebaut: Unten ist ein tiefes Becken.','Das Wasser füllt zuerst das Becken.','Die Königin oben hat viel mehr Zeit.']:['Es regnet. Das Wasser läuft in den Eingang.','Die Königin sitzt genau darunter und wird zuerst nass.','Danach läuft es in die Kammern links und rechts.'];
 window.__bild=n=>{if(cv.width!==1688||cv.height!==780){cv.width=1688;cv.height=780;}const t=n/FPS,Rn=mulberry32(n+3);for(let k=0;k<7;k++)schritt(t<.7?0:min(.17,(t-.7)*.12));
  x.setTransform(1,0,0,1,0,0);x.drawImage(GR,0,0);x.setTransform(2,0,0,2,0,0);
  for(const o of lauf){const l=(t-o.s)*74,q=l<0?[...o.w[0],-1.57]:auf_(o.w,l);if(!q)continue;traegtB(q,t,l<0);}
  for(let i=0;i<4;i++){const a=X(8.4+i*.88),f=min(Y(6.62),pegel(a,5*K)-1);larve(a,f+sin(t*2.4+i)*(f<Y(6.55)?1.2:0),6.6,.5,i);}
  wasserBild(t);x.save();x.setTransform(2,0,0,2,LY.ox*2,LY.oy*2);x.clip(P);x.setTransform(1,0,0,1,0,0);x.drawImage(GL,0,0);x.restore();x.setTransform(2,0,0,2,0,0);
  for(let i=0;i<4;i++){const a=X(8.4+i*.88),f=pegel(a,5*K)-1;if(f<Y(6.55))larve(a,f+sin(t*2.4+i)*1.2,6.6,.5,i);}
  // Spritzer dort, wo der Strahl auf Boden oder Wasser trifft
  for(let i=0;i<gw;i++)for(let j=1;j<gh-1;j++){const e=id(i,j);if(O[e]&&M[e]>.05&&!fest(i,j)&&O[e+gw]&&fest(i,j+1)&&M[id(i,j-1)]>.05&&Rn()<.2)spr.push({a:LY.ox+(i+.5)*S,b:LY.oy+(j+1)*S,u:(Rn()-.5)*90,v:-50-Rn()*70,r:1.1+Rn()*1.7,l:0});}
  for(let i=spr.length;i--;){const q=spr[i];q.l+=1/FPS;q.v+=420/FPS;q.a+=q.u/FPS;q.b+=q.v/FPS;if(q.l>.45||!O[id(min(gw-1,max(0,(q.a-LY.ox)/S|0)),min(gh-1,max(0,(q.b-LY.oy)/S|0)))]){spr.splice(i,1);continue;}x.fillStyle=TO;x.beginPath();x.arc(q.a,q.b,q.r+1,0,7);x.fill();}
  for(const q of spr){x.fillStyle='#d3f4ee';x.beginPath();x.arc(q.a,q.b,q.r,0,7);x.fill();}
  // Regen draußen und Rinnsale zum Eingang
  regen=min(1,t/1.2);x.save();x.beginPath();x.rect(0,0,844,LY.oy-3);x.clip();x.lineCap='round';for(let i=0;i<90*regen;i++){const a=hash2(i,1,3)*880,sp0=.9+hash2(i,2,4)*.5,b=((hash2(i,3,5)*80+t*sp0*330)%80)-14;x.strokeStyle='rgba(40,110,146,.75)';x.lineWidth=1.6;x.beginPath();x.moveTo(a,b);x.lineTo(a-3.2,b+13);x.stroke();}x.restore();
  titel(text[t<3.2?0:t<7?1:2]);return cv.toDataURL('image/jpeg',.93);};
 const traegtB=([a,b,an],t,ruht)=>{tier('lasius',a,b,an,'lauf',ruht?.3:(t*2.6+a*.01)%1,28);larve(a+cos(an)*14,b+sin(an)*14+3,5.6,.5,a|0);};
 return DAUER*FPS;}

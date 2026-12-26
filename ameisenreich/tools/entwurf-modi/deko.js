// Deko in der Erde für die Belagerung: sucht selbst freie Erde, hält Abstand zu Gängen, Räumen und Fels
window.erdDeko=(x,N,LY,sd,Q)=>{const {klump,scholle,blatt,kor,PP,mix,glied}=Q,{sin,cos,PI,max,min,hypot}=Math,ts=LY.ts,R=mulberry32(sd),X=a=>LY.ox+a*ts,Y=a=>LY.oy+a*ts,OL='#1c0b05';
 const T=(a,b)=>a<0||a>=NW?1:b<0||b>=NH?1:N.t[nIdx(a,b)],dicht=(a,b)=>{const t=T(a,b);return t!==0&&t!==3;};
 const luft=(a,b)=>{let d=3;for(let j=Math.floor(b)-3;j<=b+3;j++)for(let i=Math.floor(a)-3;i<=a+3;i++)if(!dicht(i,j))d=min(d,hypot(max(i-a,0,a-i-1),max(j-b,0,b-j-1)));return d;};
 const sicht=[(0-LY.ox)/ts,(-LY.oy)/ts,(844-LY.ox)/ts,(390-LY.oy)/ts];
 const wur=[];
 // Wurzeln: wachsen von einem Punkt nach unten, weichen Räumen aus, werden dünner, verzweigen
 const wurzel=(a,b,w,r,tief=0)=>{const P=[[a,b,r]];let n=0;while(r>.028&&n++<26){let best=null;for(let k=-3;k<=3;k++){const q=w+k*.24+sin(n*.9+sd)*.22,u=a+cos(q)*.5,v=b+sin(q)*.5,l=luft(u,v);if(l<.42+r)continue;const g=Math.abs(k)*.3+Math.abs(q-PI/2)*.35-min(l,1.4)*.4+R()*.55;if(!best||g<best[0])best=[g,q,u,v];}if(!best)break;[,w,a,b]=best;r*=.93;P.push([a,b,r]);if(tief<2&&n>2&&R()<.34&&r>.04)wurzel(a,b,w+(R()<.5?-1:1)*(.6+R()*.4),r*.62,tief+1);}
  if(P.length<3)return;wur.push(...P);const strang=(f,z,d=0)=>{x.fillStyle=f;x.beginPath();const L=[],M=[];P.forEach(([u,v,q],i)=>{const A=P[max(0,i-1)],B=P[min(P.length-1,i+1)],t=Math.atan2(B[1]-A[1],B[0]-A[0]),k=max(.2,q*(1+.16*sin(i*2.3))*(tief?1:min(1,.12+i*.24))*ts)+z;L.push([X(u)+sin(t)*k-d,Y(v)-cos(t)*k-d]);M.unshift([X(u)-sin(t)*k*(d?.05:1)-d,Y(v)+cos(t)*k*(d?.05:1)-d]);});const Z=[...L,...M];x.moveTo(...Z[0]);for(let i=1;i<Z.length;i++){const p=Z[i],o=Z[i-1];x.quadraticCurveTo(o[0],o[1],(p[0]+o[0])/2,(p[1]+o[1])/2);}x.closePath();x.fill();};
  x.save();x.translate(ts*.05,ts*.09);strang('rgba(24,8,3,.45)',3);x.restore();strang(OL,1.7);strang('#7b4d2b',0);strang('rgba(222,170,112,.42)',-1.2,.4);
  x.lineCap='round';for(let i=2;i<P.length;i+=1){if(R()<.45)continue;const [u,v]=P[i],e=R()<.5?-1:1,l=(.2+R()*.32)*ts;x.strokeStyle='rgba(176,124,78,.7)';x.lineWidth=1;x.beginPath();x.moveTo(X(u),Y(v));x.quadraticCurveTo(X(u)+e*l*.6,Y(v)+l*.1,X(u)+e*l,Y(v)+l*.7);x.stroke();}};
 // Dinge, die in der Erde stecken. Größe 1 = ein Block Halbmesser, Mitte bei 0
 const ding={
  schnecke:s=>{const p=PP('M-46 22C-56 -14 -30 -48 8 -46C44 -42 56 -6 40 20C28 40 2 44 -14 34L-50 40C-58 38 -56 28 -46 22Z');kor(x,p,'#b58a5c',[-56,-48,108,92],{lw:5,ol:OL,z:.8,tex:y=>{y.strokeStyle='rgba(66,30,12,.7)';y.lineWidth=5;y.lineCap='round';y.beginPath();for(let i=0;i<=60;i++){const t=i/60*PI*4.4,q=44*(1-i/64)**1.05,a=2+cos(t+2.6)*q,b=-4+sin(t+2.6)*q*.94;i?y.lineTo(a,b):y.moveTo(a,b);}y.stroke();y.strokeStyle='rgba(84,40,18,.34)';y.lineWidth=2.6;for(let i=0;i<13;i++){const t=i/13*PI*2;y.beginPath();y.moveTo(2+cos(t)*30,-4+sin(t)*28);y.lineTo(2+cos(t+.12)*46,-4+sin(t+.12)*44);y.stroke();}}});},
  eichel:s=>{x.rotate(-.5);kor(x,PP('M-24 -8C-30 24 -12 50 0 60C12 50 30 24 24 -8Z'),'#a87236',[-28,-10,56,70],{lw:5,ol:OL,z:.9});kor(x,PP('M-32 -6C-34 -32 -14 -42 0 -42C14 -42 34 -32 32 -6C14 4 -14 4 -32 -6Z'),'#7a5230',[-34,-42,68,46],{lw:5,ol:OL,z:.7,tex:y=>{y.fillStyle='rgba(30,12,4,.35)';for(let j=0;j<4;j++)for(let i=0;i<7;i++){y.beginPath();y.ellipse(-32+i*10+(j%2)*5,-34+j*10,3.4,2.4,0,0,7);y.fill();}}});x.strokeStyle=OL;x.lineWidth=7;x.lineCap='round';x.stroke(PP('M0 -42Q2 -52 9 -56'));},
  keim:s=>{ding.eichel(s);x.rotate(.5);},
  pilzfaden:s=>{x.lineCap='round';const ast=(a,b,t,l,w,n)=>{const u=a+cos(t)*l,v=b+sin(t)*l;x.strokeStyle=n>2?'rgba(226,200,164,.62)':'rgba(214,186,148,.46)';x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo((a+u)/2+sin(t)*l*.2,(b+v)/2-cos(t)*l*.2,u,v);x.stroke();if(n)for(const e of[-1,1])if(R()<.92)ast(u,v,t+e*(.25+R()*.4),l*(.66+R()*.2),w*.78,n-1);};for(let i=0;i<4;i++)ast(0,0,i*1.6+R()*.6,17,3.4,3);klump(x,0,0,9,'#d8bd94',R,{lw:3,ol:OL,z:.6});},
  blaetter:s=>{for(const [a,b,t,c] of[[-46,16,-.35,'#8a5226'],[-20,-22,.5,'#a4662c'],[-34,22,.16,'#744220']])blatt(x,a,b,72,19,t,c,{lw:4.4,ol:OL});},
  ast:s=>{x.rotate(-.25);glied(x,[[-62,10,11,0,-4,10],[0,-4,10,58,8,7],[4,-4,7,30,-34,4]],'#6d4527',4);x.strokeStyle='rgba(30,12,4,.5)';x.lineWidth=2.6;x.stroke(PP('M-54 8L-14 -2M-40 14L-6 4M12 0L46 8'));},
  kiesel:s=>{for(const [a,b,r,c] of[[-26,8,22,'#8c7c70'],[16,14,18,'#a08a76'],[-2,-18,16,'#77685f'],[36,-6,12,'#93806e']])klump(x,a,b,r,c,R,{lw:4,ol:OL,un:.12,z:.7,gl:.2});}};
 const wo=[];const setz=(k,a,b,s)=>{wo.push([a,b,s,k]);x.save();x.translate(X(a),Y(b));const m=s*ts/60;
   if(k!=='pilzfaden'){x.fillStyle='rgba(26,9,3,.42)';x.beginPath();x.ellipse(1.5,s*ts*.16,s*ts*1.08,s*ts*.84,0,0,7);x.fill();}
   x.save();x.rotate((R()-.5)*.7);x.scale(m,m);ding[k](s);x.restore();
   if(k!=='pilzfaden')for(let i=0;i<4;i++){const t=.35+i*.75+R()*.3,q=s*ts*(.92+R()*.16);scholle(x,cos(t)*q,sin(t)*q*.8,ts*(.09+R()*.08),mix('#7a4a2c','#5a3018',R()),R,OL);}   // Erde drückt von unten dagegen
   x.restore();};
 // große Wurzeln unter den Räumen und am Rand
 const S=[];for(let i=0;i<220;i++){const a=sicht[0]+R()*(sicht[2]-sicht[0]),b=sicht[1]+1+R()*(sicht[3]-sicht[1]-3),l=luft(a,b);if(l>.5&&!dicht(Math.floor(a),Math.floor(b-1.6)))S.push([l+R(),a,b]);}S.sort((p,q)=>q[0]-p[0]);const W=[];
 for(const [,a,b] of S){if(W.length>4)break;if(W.some(w=>Math.abs(w-a)<4.2)||Math.abs(a-13.5)<1.6)continue;W.push(a);wurzel(a,b-.12,PI/2+(R()<.5?-1:1)*(.35+R()*.5),.15+R()*.05);}
 // kleine Dinge: höchstens so viele, dass Ruhe bleibt
 const art=['schnecke','eichel','pilzfaden','blaetter','kiesel','ast','pilzfaden','schnecke','eichel','blaetter'],K=[];const D=x.getImageData?1:0;for(let i=0;i<500&&K.length<11;i++){const a=sicht[0]+.8+R()*(sicht[2]-sicht[0]-1.6),b=sicht[1]+1+R()*(sicht[3]-sicht[1]-2.4),k=art[K.length%art.length],s=k==='pilzfaden'?.62:.42+R()*.12;if(luft(a,b)<s+.34||K.some(q=>hypot(q[0]-a,q[1]-b)<2.9)||(window.__meide||[]).some(q=>a>q[0]&&a<q[2]&&b>q[1]&&b<q[3])||wur.some(q=>hypot(q[0]-a,q[1]-b)<s+.3))continue;K.push([a,b]);setz(k,a,b,s);}
 return K.length;};

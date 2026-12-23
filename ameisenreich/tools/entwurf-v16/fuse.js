// Verschmelzende Biome: Farben laufen über Gewichtskarten ineinander, Material wird Stück für Stück gestreut und dünnt zum Nachbarn hin aus
const _n=(u,v)=>.22*Math.sin(u*1.9+v*1.1)+.16*Math.sin(v*2.7-u*1.6)+.09*Math.sin(u*5.3+v*4.1);
const _d=(L,u,v)=>{let d=99;for(const [a,b] of L)d=Math.min(d,Math.hypot(Math.max(a-u,0,u-a-1),Math.max(b-v,0,v-b-1)));return d;};
const GR=(cols,l,w)=>(x,a,b,t,s,R)=>{const q=s*l*(.6+R()*.8);x.strokeStyle=PK(R,cols);x.lineWidth=s*w*(.7+R()*.6);x.beginPath();x.moveTo(a-Math.cos(t)*q,b-Math.sin(t)*q);x.quadraticCurveTo(a+Math.sin(t)*q*.12,b-Math.cos(t)*q*.12,a+Math.cos(t)*q,b+Math.sin(t)*q);x.stroke();};
const ST=(cols,m,v)=>(x,a,b,t,s,R)=>D.stone(x,a,b,s*(m+R()*v),t+R()*.6,PK(R,cols)), LF=(cols,m,v,wob)=>(x,a,b,t,s,R)=>D.leaf(x,a,b,s*(m+R()*v),t+(R()-.5)*wob,PK(R,cols)),
 DOT=(cols,m,o)=>(x,a,b,t,s,R)=>{const r=s*m*(.7+R()*.7);x.lineWidth=1.2;el(x,a,b,r,r*.8,0,PK(R,cols),o);}, ND=(cols,m)=>(x,a,b,t,s,R)=>D.needle(x,a,b,s*(m+R()*.08),t+(R()-.5)*1.7,PK(R,cols));
// [Menge je Block, Reichweite in Blöcken, Zeichner, 1 = ragt über den Rand]
const MAT={
 rufa:[[30,2.7,ND(['#d8a050','#b87830','#8a5420','#e6bc74','#7f8f3a','#5e3a16'],.17),1],[.35,1.3,(x,a,b,t,s)=>{x.lineWidth=2;el(x,a,b,s*.09,s*.11,0,'#ffb02a','#7a3a06');}]],
 solen:[[26,2.6,DOT(['#e8784a','#c9502c','#f09a68','#8a2f18'],.065,'rgba(80,20,8,.7)'),1],[.4,1.5,(x,a,b,t,s,R)=>{x.lineWidth=2.4;el(x,a,b,s*.25,s*.18,0,'#4a160a','#f09a68');for(let j=0;j<3;j++)IC.ei(x,a+(j-1)*s*.1,b+s*.06,s*.05);}]],
 campo:[[34,2.8,GR(['#7a4319','#b87a40','#d09a58','#8f5524','#c48a4a'],.42,.075)],[5,1.6,DOT(['#ffe9b8','#f2cd88'],.03)]],
 oeco:[[7,2.2,LF(['#5fb83c','#7ecb4a','#4aa032','#3a8428'],.34,.16,.7),1],[2.4,.6,(x,a,b,t,s)=>{x.strokeStyle='#fffdf0';x.lineWidth=s*.04;for(let j=-1;j<2;j++){const u=a+Math.cos(t)*j*s*.09,v=b+Math.sin(t)*j*s*.09;x.beginPath();x.moveTo(u-Math.sin(t)*s*.12,v+Math.cos(t)*s*.12);x.lineTo(u+Math.sin(t)*s*.12,v-Math.cos(t)*s*.12);x.stroke();}}]],
 polyrh:[[34,2.7,DOT(['#ffe08a','#f6c650','#c98f2e','#fff2c0'],.045,'rgba(120,75,15,.35)'),1],[4,2.4,GR(['#ffe6a0','#b98534'],.4,.04)]],
 eciton:[[4,1.2,(x,a,b,t,s,R)=>underAnt(a,b,t+(R()<.5?3.14:0)+(R()-.5)*.5,s*.62/15*1.08,R()<.5?'#5a3418':SPECIES.eciton.col,'eciton','soldier'),1],[5,2.4,LF(['#5a6a2c','#6a4a20','#3f5a28','#80602a'],.17,.12,3)]],
 dorylus:[[14,2.5,DOT(['#7d4a2c','#5c3420','#8f5a38'],.13,'#1a0c06'),1]],
 odonto:[[11,2.4,LF(DRY,.28,.14,1),1],[.5,1.2,(x,a,b,t,s)=>D.shroom(x,a,b,s*.13,'#f0dcb4')]],
 cephal:[[30,2.6,GR(['#4d3d26','#77644a','#c99d5c','#5a4a30','#ddb878'],.42,.08)],[2,2,DOT(['#a9c47a','#c8dba0','#7f9c52'],.08)]],
 myrmecia:[[8,2.5,ST(['#e6b98c','#b87850','#f0d4ae','#9a5a40'],.08,.12),1],[.8,2,LF(['#8fa67a','#a9b98c','#c96f4a'],.3,.08,2)]],
 parapo:[[1.5,2.2,(x,a,b,t,s,R)=>{const c=PK(R,['#7a5230','#6a4526','#86603a']),l=s*(.8+R()*.6),k=t+(R()-.5)*.5,p=[a-Math.cos(k)*l,b-Math.sin(k)*l,a-Math.sin(k)*s*.3,b+Math.cos(k)*s*.3,a+Math.cos(k)*l,b+Math.sin(k)*l];wurzel(p,s*(.13+R()*.13),c);}],[7,2.4,DOT(['#7fa03a','#4f6428','#5f7f2c'],.06)]],
 wasp:[[20,2.6,GR(['#cbb88e','#8f7b55','#e0d0a6','#a9946a'],.34,.05)],[0,1.5,'hex']],
 termite:[[9,2.4,DOT(['#d99f60','#c88a4a','#e6b67c','#a8692e'],.13,'rgba(74,44,18,.8)'),1],[1.6,1,(x,a,b,t,s)=>el(x,a,b,s*.09,s*.08,0,'#3a200c')]],
 stag:[[30,2.6,GR(['#5a311a','#83502e','#9c6238','#4a2714'],.4,.08)],[1.8,1.1,(x,a,b,t,s,R)=>{x.save();x.translate(a,b);x.rotate(t+(R()-.5)*.4);x.fillStyle=PK(R,['#8a5530','#734424','#9c6238']);x.strokeStyle='#241006';x.lineWidth=2;x.beginPath();x.roundRect(-s*.26,-s*.13,s*.52,s*.26,s*.06);x.fill();x.stroke();x.restore();}],[.35,1.4,(x,a,b,t,s)=>D.shroom(x,a,b,s*.15,'#d9803a')]],
 bombard:[[7,2.5,ST(['#8d9aa2','#66737a','#a9b2b4','#59646a'],.09,.15),1]],
 mantis:[[34,2.4,(x,a,b,t,s,R)=>{x.strokeStyle=PK(R,['#8fc64a','#5f9430','#b5dc6e','#4d7a26']);x.lineWidth=s*.05;x.beginPath();x.moveTo(a,b+s*.25);x.quadraticCurveTo(a,b,a+(R()-.5)*s*.4,b-s*.35);x.stroke();},1]],
 locust:[[20,2.6,DOT(['#f2dc98','#a88442','#e6c868'],.035)],[6,2.2,(x,a,b,t,s,R)=>{x.strokeStyle=PK(R,['#c9a23e','#a8b04a','#e6c868']);x.lineWidth=s*.04;for(const j of [-1,0,1]){x.beginPath();x.moveTo(a,b);x.lineTo(a+j*s*.13,b-s*.32);x.stroke();}},1]],
 firebug:[[8,2.4,LF(['#c79a3c','#a5602a','#8f7a30','#b98a34'],.24,.14,1.6),1]],queen:[]};
function fuse(o){const S=Object.assign({oy:0,lab:1},o),{W,H,ts,oy}=S,h=H-oy,B=S.bio,ks=B.map(b=>({g:PAL[b.k],r:PAL[b.ring||b.k]}));S.X=a=>a*ts;S.Y=b=>oy+b*ts;const sx=3,open=new Set(S.open.map(String)),p=fieldPath((a,b)=>open.has((a-sx)+','+(b-sx)),ts);S.cave=new Path2D();S.cave.addPath(p,new DOMMatrix([1,0,0,1,-sx*ts,-sx*ts]));
 cv.width=W*DPR;cv.height=H*DPR;const x=ctx;x.setTransform(DPR,0,0,DPR,0,0);x.lineCap=x.lineJoin='round';const R=mulberry32(o.seed||11);
 const wt=(u,v)=>{const n=_n(u,v);let s=0;const w=B.map((b,i)=>{const d=Math.max(0,_d(b.cells,u,v)+(b.k==='queen'?.75:0)+n*Math.min(1,_d(b.cells,u,v)*1.4)*(i%2?1:-1));const q=Math.exp(-Math.pow(d/1.25,2)*1.15);s+=q;return q;});const base=.13;return w.map(q=>q/(s+base));};
 // Farbkarten
 const q=7,mw=Math.ceil(W/ts*q),mh=Math.ceil(h/ts*q),mk=()=>{const c=document.createElement('canvas');c.width=mw;c.height=mh;const y=c.getContext('2d');return [c,y,y.createImageData(mw,mh)];},M=[mk(),mk(),mk(),mk()],bs=PAL.base,rg=a=>RGB(a);
 const cols=[[rg(bs.e[0]),rg(bs.e[1])],rg(bs.w),rg(bs.f),rg(bs.l)],kc=ks.map(k=>[[rg(k.g.e[0]),rg(k.g.e[1])],rg(k.g.w),k.g===k.r?rg(k.g.f):rg(MX(k.g.f,k.r.f,.5)),rg(k.r.l)]);
 for(let j=0;j<mh;j++)for(let i=0;i<mw;i++){const w=wt((i+.5)/q,(j+.5)/q),wb=1-w.reduce((a,b)=>a+b,0),t=j/mh,at=(j*mw+i)*4;for(let m=0;m<4;m++)for(let c=0;c<3;c++){const g=z=>m?z[m][c]:z[0][0][c]+(z[0][1][c]-z[0][0][c])*t;let v=g(cols)*wb;for(let n=0;n<w.length;n++)v+=g(kc[n])*w[n];M[m][2].data[at+c]=v;if(!c)M[m][2].data[at+3]=255;}}
 M.forEach(m=>m[1].putImageData(m[2],0,0));x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';const map=(m,y=x)=>y.drawImage(M[m][0],0,oy,mw/q*ts,mh/q*ts);map(0);
 x.save();x.translate(0,oy);x.beginPath();x.rect(0,0,W,h);x.clip();
 for(let k=0;k<W*h/ts/ts*.5;k++)el(x,R()*W,R()*h,ts*(.5+R()*.8),ts*(.2+R()*.35),0,R()<.5?'rgba(255,230,190,.06)':'rgba(20,8,4,.09)');
 // Material einsammeln, mischen, zeichnen
 const L=[],near=(u,v)=>_d(S.open,u,v),ang=(u,v)=>{const e=.15,gx=near(u+e,v)-near(u-e,v),gy=near(u,v+e)-near(u,v-e);return Math.atan2(gy,gx)+1.57;},cw=W/ts,ch=h/ts;
 B.forEach((b,i)=>[...new Set([b.k,b.ring||b.k])].forEach((k,two)=>{const mix=b.ring?(two?1.25:.8):1;(MAT[k]||[]).forEach(m=>{const reach=b.ring&&two?Math.min(m[1],1.7):m[1];
  const put=(u,v,sn)=>{const w=wt(u,v)[i],d=_d(b.cells,u,v);if(near(u,v)<.02&&!sn)return;const pr=Math.pow(w,1.15)*Math.max(0,Math.min(1,(reach-d)/(reach*.75)));if(R()<pr*(sn?(S.dens??1):1))L.push([d+R()*.9,m[2],u,v,.62+.38*pr]);};
  if(m[2]==='hex'||m[2]==='hexG'){for(let r=0;r*.225<ch;r++)for(let c=0;c*.26<cw;c++)put(c*.26+(r%2)*.13,r*.225,1);}else for(let n=0;n<cw*ch*m[0]*mix*(S.dens??1);n++)put(R()*cw,R()*ch);});}));
 for(let k=0;k<cw*ch*.3;k++){const u=R()*cw,v=R()*ch,w=1-wt(u,v).reduce((a,b)=>a+b,0);if(R()<w)L.push([9,ST(['#a99a86','#8d7f6e'],.05,.08),u,v,1]);}
 const hex=(a,c,s,z)=>{x.beginPath();for(let i=0;i<6;i++)x.lineTo(a+Math.cos(i*1.047+.5236)*s,c+Math.sin(i*1.047+.5236)*s);x.closePath();x.fillStyle=z%3?'#f0e2ba':'#cbb68a';x.fill();x.strokeStyle='#5d4726';x.lineWidth=1.6;x.stroke();if(z%3)el(x,a,c,s*.45,s*.42,0,z%3===1?'#5a4526':'#fffdf2');};
 const hexG=(a,c,s,z)=>{x.beginPath();for(let i=0;i<6;i++)x.lineTo(a+Math.cos(i*1.047+.5236)*s,c+Math.sin(i*1.047+.5236)*s);x.closePath();x.fillStyle=z%4?'#4a2418':'#6a3018';x.fill();x.strokeStyle='#1e0c08';x.lineWidth=2;x.stroke();if(z%4){const g=x.createRadialGradient(a,c,0,a,c,s*.7);g.addColorStop(0,'#fff2a8');g.addColorStop(.5,'#ff9a24');g.addColorStop(1,'#c8380c');el(x,a,c,s*.62,s*.58,0,g);}};const dr=e=>{if(e[1]==='hexG')hexG(e[2]*ts,e[3]*ts,ts*.15,(e[2]*50+e[3]*31)|0);else if(e[1]==='hex')hex(e[2]*ts,e[3]*ts,ts*.15,(e[2]*50+e[3]*31)|0);else e[1](x,e[2]*ts,e[3]*ts,ang(e[2],e[3]),ts*e[4],R);};L.sort((a,b)=>b[0]-a[0]).forEach(dr);
 // Höhle mit gemischten Wand-, Boden- und Randfarben
 const cave=S.cave;x.strokeStyle='rgba(18,8,4,.3)';x.lineWidth=ts*.34;x.stroke(cave);x.save();x.clip(cave);x.translate(0,-oy);map(1);x.translate(0,oy);x.fillStyle='rgba(10,4,2,.2)';x.fillRect(0,0,W,h);
 x.save();x.translate(0,ts*.46);x.strokeStyle='rgba(15,6,2,.35)';x.lineWidth=ts*.14;x.stroke(cave);x.clip(cave);x.translate(0,-ts*.46-oy);map(2);x.translate(0,oy);
 x.globalAlpha=.2;B.forEach((b,i)=>{const m=(MAT[b.k]||[])[0];if(m&&typeof m[2]==='function'&&b.k!=='eciton'&&!S.leer)for(let n=0;n<cw*ch*m[0]*.35;n++){const u=R()*cw,v=R()*ch;if(near(u,v)<.01&&R()<wt(u,v)[i])m[2](x,u*ts,v*ts,R()*3,ts*.6,R);}});x.globalAlpha=1;x.restore();
 x.strokeStyle='rgba(20,8,2,.16)';x.lineWidth=ts*.5;x.stroke(cave);x.restore();
 const [lc,ly]=cvs(W,H);ly.lineJoin='round';ly.translate(0,oy);ly.lineWidth=ts*.15;ly.stroke(cave);ly.translate(0,-oy);ly.globalCompositeOperation='source-in';map(3,ly);x.drawImage(lc,0,-oy,W,H);x.strokeStyle='#231108';x.lineWidth=ts*.075;x.stroke(cave);
 // einzelne Stücke wachsen über den Rand, dadurch wirkt nichts eingerahmt
 B.forEach((b,i)=>{const m=(MAT[b.ring||b.k]||[]).find(z=>z[3]);if(m)rand({...S,Y:v=>v*ts},b,.13).forEach(e=>{if(R()<(m[0]>12?.75:m[0]>6?.4:.28)){const o=.03+R()*.2;m[2](x,e.x+e.nx*o*ts,e.y+e.ny*o*ts,e.a,ts*.95,R);}});});
 B.forEach((b,i)=>{const c=PAL[b.k].glow||b.glow;if(!c)return;for(let n=0;n<cw*ch*1.5;n++){const u=R()*cw,v=R()*ch,w=wt(u,v)[i];if(R()<w*w){const s=ts*(.35+R()*.4),z=x.createRadialGradient(u*ts,v*ts,0,u*ts,v*ts,s);z.addColorStop(0,C(c,.5));z.addColorStop(1,C(c,0));x.fillStyle=z;x.fillRect(u*ts-s,v*ts-s,s*2,s*2);el(x,u*ts,v*ts,ts*.035,ts*.035,0,'#fff');}}});
 x.restore();if(oy)himmel(S);return S;}
function himmel(S){const {W,H,ts,oy}=S; if(oy){const g=ctx.createLinearGradient(0,0,0,oy);g.addColorStop(0,'#7fc4ee');g.addColorStop(1,'#e2f3e2');ctx.fillStyle=g;ctx.fillRect(0,0,W,oy);
  const R=mulberry32(9),mx=(S.shaft+.5)*ts;for(let q=0;q<W;q+=2.2){if(Math.abs(q-mx)<ts*1.1)continue;ctx.strokeStyle=['#4c9a34','#68b844','#3b7f2b'][R()*3|0];ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(q,oy+3);ctx.quadraticCurveTo(q,oy-5,q+(R()-.5)*9,oy-7-R()*ts*.34);ctx.stroke();}
  ctx.fillStyle='#b87a45';ctx.strokeStyle='#2c1709';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(mx-ts*1.25,oy+4);ctx.quadraticCurveTo(mx-ts*.5,oy-ts*.55,mx-ts*.3,oy-ts*.55);ctx.lineTo(mx+ts*.3,oy-ts*.55);ctx.quadraticCurveTo(mx+ts*.5,oy-ts*.55,mx+ts*1.25,oy+4);ctx.closePath();ctx.fill();ctx.stroke();
  for(let i=0;i<34;i++){const u=(R()-.5)*1.7,y=oy-R()*(1-Math.abs(u)/1.0)*ts*.45;el(ctx,mx+u*ts,y,3,2.4,0,['#8f5a30','#d79a60'][i%2]);}el(ctx,mx,oy-ts*.53,ts*.3,ts*.11,0,'#1d0d05');}
}

// Entwurf v16: Nest-Maler auf der echten Spiel-Engine (fieldPath, underAnt, antSprites). Wird nur zur Laufzeit eingespielt.
window.requestAnimationFrame=()=>0; DPR=2;
const RGB=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)), C=(h,a=1)=>`rgba(${RGB(h)},${a})`, MX=(a,b,k)=>{const p=RGB(a),q=RGB(b);return '#'+p.map((v,i)=>Math.round(v+(q[i]-v)*k).toString(16).padStart(2,'0')).join('');};
// e Erde oben/unten, w Rückwand, f Boden, l Rand
const PAL={
 base:{e:['#a36c3d','#5a351f'],w:'#5e3a22',f:'#d8a566',l:'#e9b77c'},
 queen:{e:['#a8664c','#623628'],w:'#6b3440',f:'#e6b098',l:'#ffd0c0'},
 solen:{n:'Roter Lehm',e:['#e2401f','#8e1a0e'],w:'#7c2013',f:'#ee8a54',l:'#ffb07c'},
 rufa:{n:'Nadelwald',e:['#3f7a34','#1d4a20'],w:'#33401f',f:'#a9a052',l:'#d6f07a'},
 campo:{n:'Altes Holz',e:['#b8621f','#6e330d'],w:'#5a3012',f:'#e2ab62',l:'#ffd590'},
 polyrh:{n:'Goldseide',e:['#f0ac12','#a5660a'],w:'#80520f',f:'#f3d377',l:'#fff0a8'},
 oeco:{n:'Blätterdach',e:['#4fc22e','#1f7a1c'],w:'#2b6322',f:'#aed670',l:'#dcf79a'},
 eciton:{n:'Dschungelboden',e:['#b02a62','#5a1038'],w:'#4a0f30',f:'#e08a8a',l:'#ffb0c8'},
 dorylus:{n:'Asche und Glut',e:['#3b2f38','#120c12'],w:'#241b20',f:'#8d7a7c',l:'#ff9a4a'},
 odonto:{n:'Moderholz',e:['#1f9a9a','#0d5058'],w:'#1d4245',f:'#8fd6c0',l:'#c2efd8'},
 cephal:{n:'Moos und Rinde',e:['#7d8f1f','#43520f'],w:'#3f3a1c',f:'#bca86a',l:'#e2dc8c'},
 myrmecia:{n:'Wüstenkies',e:['#f5c866','#c98a35'],w:'#96642e',f:'#f7dfa2',l:'#fff3cc'},
 parapo:{n:'Urwaldwurzeln',e:['#6a3cb4','#2b1360'],w:'#2a1a44',f:'#a98ad8',l:'#d2b4f4'}};
const SIZ={solen:'klein',rufa:'mittel',polyrh:'mittel',oeco:'mittel',eciton:'mittel',dorylus:'mittel',odonto:'groß',cephal:'groß',campo:'groß',myrmecia:'riesig',parapo:'riesig'};
const PER={klein:4,mittel:2,'groß':1,riesig:.5}, LEN={klein:.52,mittel:.74,'groß':1.04,riesig:1.62};
const el=(x,a,b,r,s,rot,c,st)=>{x.beginPath();x.ellipse(a,b,r,s,rot,0,6.283);if(c){x.fillStyle=c;x.fill();}if(st){x.strokeStyle=st;x.stroke();}};
const D={
 leaf(x,a,b,s,r,c){x.save();x.translate(a,b);x.rotate(r);x.fillStyle=c;x.strokeStyle='rgba(20,40,10,.7)';x.lineWidth=s*.09;x.beginPath();x.moveTo(-s,0);x.quadraticCurveTo(0,-s*.75,s,0);x.quadraticCurveTo(0,s*.75,-s,0);x.fill();x.stroke();x.beginPath();x.moveTo(-s,0);x.lineTo(s*.8,0);x.strokeStyle='rgba(235,255,190,.5)';x.stroke();x.restore();},
 needle(x,a,b,s,r,c){x.strokeStyle=c;x.lineWidth=s*.16;x.beginPath();x.moveTo(a-Math.cos(r)*s,b-Math.sin(r)*s);x.lineTo(a+Math.cos(r)*s,b+Math.sin(r)*s);x.stroke();},
 stone(x,a,b,s,r,c){el(x,a,b+s*.25,s*1.15,s*.85,r,'rgba(30,15,5,.45)');el(x,a,b,s*1.1,s*.8,r,c);el(x,a-s*.3,b-s*.28,s*.4,s*.18,r,'rgba(255,255,255,.4)');},
 shroom(x,a,b,s,c,g){if(g){const q=x.createRadialGradient(a,b-s,0,a,b-s,s*3.4);q.addColorStop(0,C(g,.55));q.addColorStop(1,C(g,0));x.fillStyle=q;x.fillRect(a-s*4,b-s*5,s*8,s*8);}x.fillStyle='#f3e6cc';x.strokeStyle='rgba(20,10,10,.75)';x.lineWidth=s*.16;x.beginPath();x.roundRect(a-s*.24,b-s,s*.48,s*1.1,s*.2);x.fill();x.stroke();x.fillStyle=c;x.beginPath();x.moveTo(a-s,b-s*.8);x.quadraticCurveTo(a,b-s*2.5,a+s,b-s*.8);x.closePath();x.fill();x.stroke();el(x,a-s*.3,b-s*1.3,s*.17,s*.12,0,'rgba(255,255,255,.75)');},
 root(x,a,b,len,w,R,c){for(const [cc,ww] of [['rgba(18,8,10,.75)',w*1.45],[c,w],['rgba(255,235,220,.2)',w*.25]]){x.strokeStyle=cc;x.lineWidth=ww;x.beginPath();x.moveTo(a,b);x.bezierCurveTo(a+R*len*.5,b+len*.3,a-R*len*.4,b+len*.6,a+R*len*.3,b+len);x.stroke();}}
};
function decor(k,x,W,H,ts,R,zone){ // zone: 0 Erde, 1 Rückwand, 2 Boden
 const N=W*H/ts/ts, E=(d,f)=>{for(let i=0;i<N*d;i++)f(R()*W,R()*H,i);}, pk=a=>a[R()*a.length|0], m=[1,.8,.22][zone];
 if(k==='rufa'){E(9*m,(a,b)=>D.needle(x,a,b,ts*(.13+R()*.13),R()*3.1,pk(['#7f9a3e','#5c7a2f','#c08a3e','#96622a','#a9b85a'])));if(!zone)E(.25,(a,b)=>D.stone(x,a,b,ts*.1,R()*3,'#7e8a5a'));}
 if(k==='solen'){E(4*m,(a,b)=>{const r=ts*(.05+R()*.09);el(x,a,b,r*1.2,r,0,zone===2?'rgba(170,60,30,.35)':'#4a0f08');el(x,a,b+r*.5,r*.95,r*.3,0,'rgba(255,170,110,.45)');});}
 if(k==='campo'){x.lineCap='round';if(zone<2)for(let y=0;y<H;y+=ts*.17){x.strokeStyle=y/ts%.5<.2?'rgba(255,205,130,.24)':'rgba(50,22,6,.45)';x.lineWidth=ts*.045;x.beginPath();x.moveTo(0,y);for(let q=0;q<=W;q+=ts*.5)x.lineTo(q,y+Math.sin(q/ts*.7+y/ts*.25)*ts*.12);x.stroke();}if(!zone)E(.12,(a,b)=>{for(let r=4;r>0;r--)el(x,a,b,ts*.09*r,ts*.06*r,0,r%2?'#6b3b16':'#b97a3c');});if(zone===2)E(2,(a,b)=>el(x,a,b,ts*.05,ts*.03,R()*3,'#fff0c8'));}
 if(k==='polyrh'){x.lineCap='round';if(zone<2)E(1.1,(a,b)=>{x.strokeStyle='rgba(255,250,205,.5)';x.lineWidth=ts*.025;for(let i=0;i<5;i++){const r=R()*6.28,l=ts*(.3+R()*.5);x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(r)*l,b+Math.sin(r)*l);x.stroke();}});E(1.2*m,(a,b)=>{const s=ts*.09;x.fillStyle='#fffbd0';x.beginPath();x.moveTo(a,b-s);x.quadraticCurveTo(a,b,a+s,b);x.quadraticCurveTo(a,b,a,b+s);x.quadraticCurveTo(a,b,a-s,b);x.quadraticCurveTo(a,b,a,b-s);x.fill();});}
 if(k==='oeco')E(3.4*m,(a,b)=>D.leaf(x,a,b,ts*(.2+R()*.16),R()*6.28,pk(['#63b83f','#3f8f2c','#8fd050','#2f7526'])));
 if(k==='eciton'){E(2.2*m,(a,b)=>D.leaf(x,a,b,ts*(.12+R()*.14),R()*6.28,pk(['#b3473f','#5a7a35','#8d2f4d','#d27a3c'])));if(!zone){x.lineCap='round';E(.18,(a,b)=>D.root(x,a,b,ts*.9,ts*.09,R()-.5,'#a8596a'));}}
 if(k==='dorylus'){x.lineCap=x.lineJoin='round';if(!zone)E(.8,(a,b)=>{const p=new Path2D();p.moveTo(a,b);let u=a,v=b;for(let i=0;i<4;i++){u+=(R()-.5)*ts*.7;v+=(R()-.4)*ts*.45;p.lineTo(u,v);}for(const [c,w] of [['rgba(255,80,20,.25)',.2],['#ff6a1e',.07],['#ffe08a',.025]]){x.strokeStyle=c;x.lineWidth=ts*w;x.stroke(p);}});E(2*m,(a,b)=>D.stone(x,a,b,ts*(.04+R()*.06),R()*3,pk(['#6b6068','#3a3036','#857a80'])));E(1.5*m,(a,b)=>el(x,a,b,ts*.03,ts*.03,0,'#ffb04a'));}
 if(k==='odonto'){if(!zone){for(let y=0;y<H;y+=ts*.24){x.strokeStyle='rgba(8,34,36,.35)';x.lineWidth=ts*.05;x.beginPath();x.moveTo(0,y);for(let q=0;q<=W;q+=ts*.5)x.lineTo(q,y+Math.sin(q/ts+y)*ts*.1);x.stroke();}E(.55,(a,b)=>D.shroom(x,a,b,ts*(.13+R()*.12),pk(['#ff8a3a','#ffb04a','#ff6a4a'])));}E(1.6*m,(a,b)=>el(x,a,b,ts*.07,ts*.05,0,'rgba(150,240,190,.5)'));}
 if(k==='cephal'){if(!zone){for(let q=0;q<W;q+=ts*.2){x.strokeStyle='rgba(34,24,8,.42)';x.lineWidth=ts*.06;x.beginPath();x.moveTo(q,0);for(let y=0;y<=H;y+=ts*.4)x.lineTo(q+Math.sin(y/ts*1.6+q)*ts*.09,y);x.stroke();}}E(3*m,(a,b)=>{for(let i=0;i<4;i++)el(x,a+(R()-.5)*ts*.24,b+(R()-.5)*ts*.14,ts*.08,ts*.07,0,pk(['#93b840','#6f9230','#b4d05a']));});}
 if(k==='myrmecia'){E(3.6*m,(a,b)=>D.stone(x,a,b,ts*(.06+R()*.13),R()*3,pk(['#d9c3a0','#b98d5c','#e7d6b8','#a9785a'])));if(zone===2)for(let y=0;y<H;y+=ts*.28){x.strokeStyle='rgba(180,120,50,.25)';x.lineWidth=ts*.035;x.beginPath();x.moveTo(0,y);for(let q=0;q<=W;q+=ts*.25)x.lineTo(q,y+Math.sin(q/ts*4)*ts*.05);x.stroke();}}
 if(k==='parapo'){x.lineCap='round';if(zone<2)E(zone?.5:.34,(a,b)=>D.root(x,a,b-ts*.5,ts*(.9+R()*.9),ts*(.1+R()*.1),R()-.5,pk(['#8c6a52','#6f4f63'])));if(!zone)E(.4,(a,b)=>D.shroom(x,a,b,ts*(.1+R()*.1),'#58e0e8','#58e0e8'));E(1.4*m,(a,b)=>el(x,a,b,ts*.03,ts*.03,0,'#9ff6ff'));}
}
const cvs=(W,H)=>{const c=document.createElement('canvas');c.width=W*DPR;c.height=H*DPR;const x=c.getContext('2d');x.scale(DPR,DPR);return [c,x];};
function layer(S,key,P){ // komplette Welt in einer Palette
 const {W,H,ts,oy}=S,[c,x]=cvs(W,H),R=mulberry32(RGB(P.e[0])[0]*7+3),h=H-oy; x.save();x.translate(0,oy);
 let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,P.e[0]);g.addColorStop(1,P.e[1]);x.fillStyle=g;x.fillRect(0,0,W,h);
 for(let k=0;k<W*h/ts/ts*.4;k++)el(x,R()*W,R()*h,ts*(.5+R()*.8),ts*(.2+R()*.35),0,R()<.5?'rgba(255,230,190,.06)':'rgba(20,8,4,.09)');
 for(let k=0;k<W*h/ts/ts*5;k++)el(x,R()*W,R()*h,ts*(.02+R()*.035),ts*(.015+R()*.025),R()*3,R()<.6?'rgba(30,14,8,.4)':'rgba(255,225,180,.32)');
 if(key==='base')for(let k=0;k<W*h/ts/ts*.3;k++)D.stone(x,R()*W,R()*h,ts*(.06+R()*.09),R()*3,['#a99a86','#8d7f6e','#c2ab88'][k%3]);
 env(key,x,S,R,h);
 const p=S.cave; x.lineJoin='round'; x.strokeStyle='rgba(18,8,4,.32)';x.lineWidth=ts*.36;x.stroke(p);
 x.save();x.clip(p);x.fillStyle=P.w;x.fillRect(0,-ts*2,W,h+ts*2);decor(key,x,W,h,ts,R,1);x.fillStyle='rgba(10,4,2,.22)';x.fillRect(0,-ts*2,W,h+ts*2);
 x.save();x.translate(0,ts*.46);x.strokeStyle='rgba(15,6,2,.35)';x.lineWidth=ts*.14;x.stroke(p);x.clip(p);x.fillStyle=P.f;x.fillRect(0,-ts*3,W,h+ts*3);
 for(let k=0;k<W*h/ts/ts*2;k++)el(x,R()*W,R()*h,ts*(.03+R()*.05),ts*(.02+R()*.03),0,R()<.5?'rgba(255,250,225,.3)':'rgba(90,40,10,.16)');decor(key,x,W,h,ts,R,2);x.restore();
 x.strokeStyle='rgba(20,8,2,.16)';x.lineWidth=ts*.5;x.stroke(p);x.restore();
 x.strokeStyle=P.l;x.lineWidth=ts*.17;x.stroke(p);x.strokeStyle='#231108';x.lineWidth=ts*.08;x.stroke(p); x.restore(); return c;
}
function mask(S,cells,rad,oth=[]){const DD=(L,u,v)=>{let d=9;for(const [a,b] of L)d=Math.min(d,Math.hypot(Math.max(a-u,0,u-a-1),Math.max(b-v,0,v-b-1)));return d;}; // weicher, unregelmäßiger Rand: so mischt sich das Biom in die Erde
 const q=8,w=S.W/S.ts*q|0,h=(S.H-S.oy)/S.ts*q|0,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),I=x.createImageData(w,h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=(i+.5)/q,v=(j+.5)/q;let d=9;for(const [a,b] of cells){const dx=Math.max(a-u,0,u-a-1),dy=Math.max(b-v,0,v-b-1);d=Math.min(d,Math.hypot(dx,dy));}
  const d0=d;d+=.22*Math.sin(u*3.1+v*1.7)+.18*Math.sin(v*4.3-u*2.2)+.1*Math.sin(u*9+v*7);const k=Math.max(0,Math.min(1,(rad-d)/(rad*.42)));const z=oth.length?Math.max(0,Math.min(1,(DD(oth,u,v)-d0+.12+.16*Math.sin(u*5+v*3))/.3)):1;I.data[(j*w+i)*4+3]=255*k*k*(3-2*k)*z;}
 x.putImageData(I,0,0);return c;
}
function scene(o){ // o: W,H,ts,oy,open[[x,y]],bio[{k,cells,rad}],shaft
 const S=Object.assign({oy:0},o),{W,H,ts,oy}=S;S.X=a=>a*ts;S.Y=b=>oy+b*ts;const set=new Set(S.open.map(String)),sx=2,p=fieldPath((a,b)=>set.has((a-sx)+','+(b-sx)),ts);
 S.cave=new Path2D();S.cave.addPath(p,new DOMMatrix([1,0,0,1,-sx*ts,-sx*ts]));
 cv.width=W*DPR;cv.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);ctx.lineCap=ctx.lineJoin='round';ctx.imageSmoothingEnabled=true;
 ctx.drawImage(layer(S,'base',PAL.base),0,0,W,H);
 for(const b of S.bio||[]){const L=layer(S,b.k,PAL[b.k]),x=L.getContext('2d');x.globalCompositeOperation='destination-in';x.imageSmoothingQuality='high';x.setTransform(DPR,0,0,DPR,0,0);x.drawImage(mask(S,b.cells,b.rad||1.9,S.bio.filter(o=>o!==b).flatMap(o=>o.cells)),0,oy,W,H-oy);ctx.globalAlpha=b.a??1;ctx.drawImage(L,0,0,W,H);ctx.globalAlpha=1;}
 for(const b of S.bio||[])if(b.k!=='queen'&&!b.a&&!b.np)props(S,b.ring?{...b,k:b.ring}:b);
 if(oy){const g=ctx.createLinearGradient(0,0,0,oy);g.addColorStop(0,'#7fc4ee');g.addColorStop(1,'#e2f3e2');ctx.fillStyle=g;ctx.fillRect(0,0,W,oy);
  const R=mulberry32(9),mx=(S.shaft+.5)*ts;for(let q=0;q<W;q+=2.2){if(Math.abs(q-mx)<ts*1.1)continue;ctx.strokeStyle=['#4c9a34','#68b844','#3b7f2b'][R()*3|0];ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(q,oy+3);ctx.quadraticCurveTo(q,oy-5,q+(R()-.5)*9,oy-7-R()*ts*.34);ctx.stroke();}
  ctx.fillStyle='#b87a45';ctx.strokeStyle='#2c1709';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(mx-ts*1.25,oy+4);ctx.quadraticCurveTo(mx-ts*.5,oy-ts*.55,mx-ts*.3,oy-ts*.55);ctx.lineTo(mx+ts*.3,oy-ts*.55);ctx.quadraticCurveTo(mx+ts*.5,oy-ts*.55,mx+ts*1.25,oy+4);ctx.closePath();ctx.fill();ctx.stroke();
  for(let i=0;i<34;i++){const u=(R()-.5)*1.7,y=oy-R()*(1-Math.abs(u)/1.0)*ts*.45;el(ctx,mx+u*ts,y,3,2.4,0,['#8f5a30','#d79a60'][i%2]);}el(ctx,mx,oy-ts*.53,ts*.3,ts*.11,0,'#1d0d05');}
 return S;
}
const setA=(S,sp,u,v,ang=0,len=.6,o={})=>{const x=S.X(u),y=S.Y(v);el(ctx,x,y+S.ts*.1*len*1.4,S.ts*len*.4,S.ts*len*.2,0,'rgba(30,12,4,.28)');underAnt(x,y,ang,len*S.ts/15*1.08,SPECIES[sp].col,sp,o.t||'worker');if(o.c){const hx=x+Math.cos(ang)*S.ts*len*.62,hy=y+Math.sin(ang)*S.ts*len*.62;IC[o.c](ctx,hx,hy,S.ts*.13);}};
// Rohstoffe
const IC={
 futter(x,a,b,r){x.lineWidth=Math.max(1.2,r*.22);el(x,a,b,r,r,0,'#ff7a35','#6e2408');el(x,a-r*.3,b-r*.36,r*.33,r*.22,-.5,'#ffe0c4');},
 erde(x,a,b,r){x.lineWidth=Math.max(1,r*.2);el(x,a,b,r,r*.9,0,'#8a5a33','#38200f');},
 ei(x,a,b,r){x.lineWidth=1;el(x,a,b,r*1.2,r*.85,.4,'#fffaf0','#6b5030');},
 chitin(x,a,b,r){x.save();x.translate(a,b);x.lineWidth=Math.max(1.2,r*.2);x.fillStyle='#4f8fd0';x.strokeStyle='#142c4a';x.beginPath();x.moveTo(-r,r*.55);x.quadraticCurveTo(-r*.95,-r*1.05,0,-r*1.05);x.quadraticCurveTo(r*.95,-r*1.05,r,r*.55);x.quadraticCurveTo(0,r*1.05,-r,r*.55);x.fill();x.stroke();x.strokeStyle='#bfe4ff';x.beginPath();x.arc(0,0,r*.68,3.6,4.9);x.stroke();x.strokeStyle='rgba(20,44,74,.7)';x.beginPath();x.moveTo(0,-r*.95);x.lineTo(0,r*.7);x.stroke();x.restore();},
 duft(x,a,b,r){x.lineWidth=Math.max(1.2,r*.18);for(let i=0;i<5;i++){const t=i*1.2566-1.57;el(x,a+Math.cos(t)*r*.6,b+Math.sin(t)*r*.6,r*.5,r*.36,t,'#ff86c8','#6a1748');}el(x,a,b,r*.36,r*.36,0,'#ffe36a','#6a1748');},
 erbgut(x,a,b,r){x.save();x.translate(a,b);x.rotate(.35);x.lineWidth=Math.max(1.2,r*.18);el(x,0,0,r*.78,r*1.08,0,'#4fd6a4','#0d4a38');x.strokeStyle='#eafff6';x.lineWidth=r*.16;for(const s of [1,-1]){x.beginPath();for(let t=-1;t<=1.01;t+=.1)x.lineTo(Math.sin(t*3.6)*s*r*.34,t*r*.72);x.stroke();}x.restore();},
 nektar(x,a,b,r){x.lineWidth=Math.max(1.2,r*.2);x.fillStyle='#ffbf2e';x.strokeStyle='#6b3d05';x.beginPath();x.moveTo(a,b-r*1.15);x.bezierCurveTo(a+r*.35,b-r*.5,a+r*.85,b-r*.1,a+r*.85,b+r*.3);x.arc(a,b+r*.25,r*.85,0,3.1416);x.bezierCurveTo(a-r*.85,b-r*.1,a-r*.35,b-r*.5,a,b-r*1.15);x.fill();x.stroke();el(x,a-r*.32,b+r*.2,r*.16,r*.3,.3,'#fff3c4');}
};
function pile(S,k,u,v,n,r=.13){const R=S.ts*r;let row=Math.floor((Math.sqrt(8*n+1)-1)/2),y=S.Y(v),L=[];el(ctx,S.X(u),y+R*.8,R*row*1.05,R*.7,0,'rgba(30,12,4,.3)');while(row*(row+1)/2<n)row++;let left=n;for(let w=row;w>0&&left>0;w--){const m=Math.min(w,left);for(let i=0;i<m;i++)L.push([S.X(u)+(i-(w-1)/2)*R*1.9,y]);left-=m;y-=R*1.55;}L.forEach(q=>IC[k](ctx,q[0],q[1],R));}
function queen(S,u,v,len=2.1){const x=S.X(u),y=S.Y(v),q=ctx.createRadialGradient(x,y,0,x,y,S.ts*1.5);q.addColorStop(0,'rgba(255,150,210,.5)');q.addColorStop(1,'rgba(255,150,210,0)');ctx.fillStyle=q;ctx.fillRect(x-S.ts*1.6,y-S.ts*1.6,S.ts*3.2,S.ts*3.2);const fr=antSprites(SPECIES.lasius.col,'lasius').soldier[0],k=len*S.ts/fr.width;el(ctx,x,y+S.ts*.25,S.ts*len*.38,S.ts*.24,0,'rgba(30,8,10,.35)');ctx.save();ctx.translate(x,y);ctx.scale(k*1.15,k);ctx.drawImage(fr,-fr.width/2,-fr.height/2);ctx.restore();
 const cx=x+S.ts*len*.33,cy=y-S.ts*.34,s=S.ts*.2;ctx.fillStyle='#ffd23f';ctx.strokeStyle='#5a3200';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-s,cy+s*.7);ctx.lineTo(cx-s*1.1,cy-s*.6);ctx.lineTo(cx-s*.4,cy);ctx.lineTo(cx,cy-s);ctx.lineTo(cx+s*.4,cy);ctx.lineTo(cx+s*1.1,cy-s*.6);ctx.lineTo(cx+s,cy+s*.7);ctx.closePath();ctx.fill();ctx.stroke();}
function eggs(S,u,v,n){for(let i=0;i<n;i++)IC.ei(ctx,S.X(u)+(i%5)*S.ts*.17+(i/5|0)%2*S.ts*.08,S.Y(v)+(i/5|0)*S.ts*.13,S.ts*.075);}
function fill(S,sp,cells,n,seed=5){ // Tiere passend zu ihrer Größe auf die Blöcke verteilen
 const z=SIZ[sp],R=mulberry32(seed),len=LEN[z],P=[];n=n??Math.floor(cells.length*PER[z]);
 if(z==='riesig'&&cells.length===6){const [a,b]=cells[0];P.push([a+.95,b+.62],[a+2.05,b+1.08],[a+.9,b+1.6]);}
 else if(z==='riesig'){const xs=cells.map(c=>c[0]),ys=cells.map(c=>c[1]),x0=Math.min(...xs),y0=Math.min(...ys);for(let i=0;i<cells.length;i+=2){const row=i/2|0,c=cells.slice().sort((a,b)=>a[1]-b[1]||a[0]-b[0]);const a=c[i],b=c[i+1]||a;P.push(a[1]===b[1]?[(a[0]+b[0])/2+.5,a[1]+.62]:[a[0]+.5,a[1]+1]);}}
 else for(const c of cells){const q=z==='klein'?[[.27,.36],[.75,.4],[.26,.8],[.74,.82]]:z==='mittel'?[[.33,.42],[.68,.8]]:[[.5,.62]];q.forEach(d=>P.push([c[0]+d[0],c[1]+d[1]]));}
 const mnx=Math.min(...cells.map(c=>c[0])),mxx=Math.max(...cells.map(c=>c[0]))+1,mxy=Math.max(...cells.map(c=>c[1]))+1,cl=(v,a,b)=>Math.max(a,Math.min(b,v));P.forEach(q=>{q[0]=cl(q[0],mnx+len*.42+.06,mxx-len*.42-.12);q[1]=Math.min(q[1],mxy-.24-(z==='riesig'?.12:0));});
 P.slice(0,n).sort((a,b)=>a[1]-b[1]).forEach(q=>{const top=!cells.some(c=>c[0]===(q[0]|0)&&c[1]===(q[1]|0)-1)&&q[1]%1<.6;setA(S,sp,q[0],q[1]+(top?.14:0),(R()<.5?0:3.14)+(R()-.5)*.6,len,{t:'soldier'});});}
const Tx=(t,x,y,s=16,c='#fff',al='left',w=700,o=true)=>{ctx.font=`${w} ${s}px Fredoka`;ctx.textAlign=al;ctx.textBaseline='middle';if(o){ctx.lineWidth=s*.24;ctx.strokeStyle='rgba(28,13,5,.9)';ctx.strokeText(t,x,y);}ctx.fillStyle=c;ctx.fillText(t,x,y);};
const pill=(x,y,w,h,c='rgba(32,18,9,.88)',st='rgba(255,220,160,.35)')=>{ctx.fillStyle=c;ctx.strokeStyle=st;ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(h/2,14));ctx.fill();ctx.stroke();};
const res=(k,v,x,y)=>{pill(x,y,78,30);IC[k](ctx,x+18,y+15,9);Tx(v,x+35,y+16,16,'#fff','left',700,false);};
function btn(k,x,y,r,on){el(ctx,x,y+3,r,r,0,'rgba(0,0,0,.35)');ctx.lineWidth=2.5;el(ctx,x,y,r,r,0,on?'#ffb42e':'rgba(38,21,11,.93)',on?'#fff0c0':'#8d6a45');ctx.save();ctx.translate(x,y);ctx.rotate(.7);const s=r/24,c=on?'#3a1c06':'#ffe9c4';ctx.fillStyle=ctx.strokeStyle=c;ctx.lineWidth=3.6*s;ctx.beginPath();ctx.moveTo(0,-13*s);ctx.lineTo(0,3*s);ctx.stroke();ctx.beginPath();if(k==='spade'){ctx.moveTo(-4*s,-13*s);ctx.lineTo(4*s,-13*s);ctx.stroke();ctx.beginPath();ctx.moveTo(-6*s,2*s);ctx.lineTo(6*s,2*s);ctx.quadraticCurveTo(6*s,11*s,0,15*s);ctx.quadraticCurveTo(-6*s,11*s,-6*s,2*s);ctx.fill();}else{ctx.lineTo(0,14*s);ctx.moveTo(0,-8*s);ctx.lineTo(0,14*s);ctx.stroke();ctx.beginPath();ctx.roundRect(-10*s,-15*s,20*s,9*s,2*s);ctx.fill();}ctx.restore();}
const grid=(S,cells,c,f,dash)=>{cells.forEach(([a,b])=>{ctx.beginPath();ctx.roundRect(S.X(a)+2,S.Y(b)+2,S.ts-4,S.ts-4,S.ts*.18);if(f){ctx.fillStyle=f;ctx.fill();}ctx.strokeStyle=c;ctx.lineWidth=dash?2.4:1.3;ctx.setLineDash(dash?[6,4]:[]);ctx.stroke();ctx.setLineDash([]);});};
const box=(x0,y0,w,h)=>{const o=[];for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)o.push([x,y]);return o;};
const snap=()=>{const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);return c;};

// große Erkennungszeichen am Rand des Raums, sie ragen über die Wand hinein
const cone=(x,a,b,s)=>{x.lineWidth=s*.07;for(let j=4;j>=0;j--)for(let i=-1;i<2;i++)el(x,a+i*s*.2*(1-j*.13),b-s*.75+j*s*.22,s*.17,s*.15,0,j%2?'#a8642c':'#8a4a1c','#3a1a08');};
const fern=(x,a,b,s,r,c)=>{x.save();x.translate(a,b);x.rotate(r);x.strokeStyle='#17300f';x.lineWidth=s*.07;x.beginPath();x.moveTo(0,0);x.lineTo(0,-s);x.stroke();for(let i=1;i<7;i++)for(const q of [-1,1])D.leaf(x,q*s*.2*(1-i*.1),-i*s*.15,s*.24*(1-i*.09),q>0?-.5:3.64,c);x.restore();};
const PRP={
 rufa:(x,a,b,s,i,up,R)=>{if(up&&i%3===0){x.save();x.translate(a,b);for(let q=0;q<11;q++){const t=q/10;D.needle(x,-s*.7+t*s*1.4,s*.12*Math.sin(t*6),s*.24,1.2+.5*Math.sin(q),q%2?'#7fd04a':'#4f9a34');}x.strokeStyle='#5a3416';x.lineWidth=s*.09;x.beginPath();x.moveTo(-s*.75,0);x.lineTo(s*.75,0);x.stroke();x.restore();}else if(i%2)cone(x,a,b+s*.3,s*.8);},
 solen:(x,a,b,s,i)=>{el(x,a,b,s*.5,s*.4,0,'#ff8a4a');el(x,a,b,s*.42,s*.32,0,'#3a0904');el(x,a,b+s*.14,s*.3,s*.12,0,'#c23a18');if(i%2)setA0(x,'solen',a,b,s*.62,i);},
 campo:(x,a,b,s,i)=>{if(i%2)for(let r=5;r>0;r--)el(x,a,b,s*.12*r,s*.1*r,0,r%2?'#7a3c10':'#e6a04a');},
 polyrh:(x,a,b,s,i,up)=>{x.strokeStyle='rgba(255,252,215,.95)';x.lineWidth=s*.035;for(let r=0;r<8;r++){const t=r*.785;x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(t)*s*.62,b+Math.sin(t)*s*.62);x.stroke();}for(let k=1;k<4;k++){x.beginPath();for(let r=0;r<=8;r++)x.lineTo(a+Math.cos(r*.785)*s*.19*k,b+Math.sin(r*.785)*s*.19*k);x.stroke();}el(x,a,b,s*.1,s*.1,0,'#fff7a0');},
 oeco:(x,a,b,s,i,up)=>{D.leaf(x,a,b,s*.85,up?(i%2?.25:-.2):(i%2?.2:3),['#6fe03a','#3fae2a','#a8f05a'][i%3]);if(i%3===0)D.leaf(x,a+s*.3,b+s*.2,s*.5,1.1,'#d8f56a');},
 eciton:(x,a,b,s,i,up)=>{if(i%2)fern(x,a,b+(up?-s*.1:s*.3),s,up?3.14:0,'#58b83a');else{for(let q=0;q<6;q++)el(x,a+Math.cos(q*1.047)*s*.26,b+Math.sin(q*1.047)*s*.26,s*.24,s*.14,q*1.047,'#ff4f9a','#5a0a30');el(x,a,b,s*.14,s*.14,0,'#ffe04a');}},
 dorylus:(x,a,b,s,i)=>{const g=x.createRadialGradient(a,b,0,a,b,s);g.addColorStop(0,'rgba(255,120,20,.6)');g.addColorStop(1,'rgba(255,80,0,0)');x.fillStyle=g;x.fillRect(a-s,b-s,s*2,s*2);el(x,a,b,s*.5,s*.24,0,'#1a0d0d');el(x,a,b,s*.42,s*.17,0,'#ff5a14');el(x,a,b,s*.28,s*.09,0,'#ffe27a');for(let q=0;q<5;q++)el(x,a+Math.sin(q*9+i)*s*.5,b-s*(.2+q*.17),s*.04,s*.04,0,'#ffc04a');},
 odonto:(x,a,b,s,i,up)=>{D.shroom(x,a,b+s*.35,s*.52,['#ff6a2a','#ffc02a','#ff4a5a'][i%3],'#ffb04a');D.shroom(x,a+s*.5,b+s*.35,s*.3,'#ffa03a');},
 cephal:(x,a,b,s,i,up)=>{for(let q=0;q<7;q++)el(x,a+(q-3)*s*.17,b+Math.sin(q*2)*s*.06,s*.17,s*.2,0,['#a8d834','#7cb024','#c8ee5a'][q%3],'rgba(30,50,5,.55)');if(up)for(let q=0;q<4;q++){x.strokeStyle='#8cc23a';x.lineWidth=s*.07;x.beginPath();x.moveTo(a+(q-1.5)*s*.25,b);x.lineTo(a+(q-1.5)*s*.25+s*.04,b+s*(.35+q%2*.2));x.stroke();}},
 myrmecia:(x,a,b,s,i,up)=>{if(!up&&i%2){x.strokeStyle='#1d5a2a';x.lineWidth=s*.06;for(const [p,q,w,h] of [[-.34,-.1,.2,.42],[.16,-.22,.2,.42],[-.13,-.55,.28,1]]){x.fillStyle='#3fa850';x.beginPath();x.roundRect(a+p*s,b+q*s,w*s,h*s,s*.13);x.fill();x.stroke();}el(x,a+s*.01,b-s*.58,s*.11,s*.09,0,'#ff5a8a');}else{D.stone(x,a,b,s*.34,.2,'#e9d2a8');D.stone(x,a+s*.45,b+s*.1,s*.22,.6,'#b98652');}},
 parapo:(x,a,b,s,i,up,R)=>{if(up){x.lineCap='round';D.root(x,a,b-s*.7,s*1.3,s*.24,(i%2?.35:-.35),i%2?'#a07a5a':'#86607a');}else{D.shroom(x,a,b+s*.3,s*.42,'#3ff0f4','#3fe0f0');D.shroom(x,a+s*.42,b+s*.32,s*.24,'#ff6af0','#ff6af0');}}};
const setA0=(x,sp,a,b,s,i)=>{const fr=antSprites(SPECIES[sp].col,sp).worker[0],k=s/fr.width;x.save();x.translate(a,b);x.rotate(i);x.scale(k,k);x.drawImage(fr,-fr.width/2,-fr.height/2);x.restore();};
function props(S,b){const set=new Set(b.cells.map(String)),open=new Set(S.open.map(String)),R=mulberry32(b.cells.length*7+b.k.length),ts=S.ts;let n=0;
 const g=ctx.createRadialGradient(0,0,0,0,0,1);for(const [cx,cy] of b.cells){const top=!open.has(cx+','+(cy-1)),bot=!open.has(cx+','+(cy+1)),l=!open.has((cx-1)+','+cy),r=!open.has((cx+1)+','+cy);
  if(top){PRP[b.k](ctx,S.X(cx+.3+R()*.4),S.Y(cy-.3),ts*.62,n++,true,R);} if(bot&&!S.bio.some(o=>o!==b&&o.cells.some(c=>c[0]===cx&&c[1]>cy&&c[1]<cy+4)))PRP[b.k](ctx,S.X(cx+.3+R()*.4),S.Y(cy+1.38),ts*.62,n++,false,R);
  if(r)PRP[b.k](ctx,S.X(cx+1.5),S.Y(cy+.5+R()*.2),ts*.62,n++,false,R); if(l)PRP[b.k](ctx,S.X(cx-.5),S.Y(cy+.5+R()*.2),ts*.62,n++,false,R);}}

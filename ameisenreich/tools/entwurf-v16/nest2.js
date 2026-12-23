// Biome v2: jeder Raum besteht aus dem echten Nistmaterial der Art. env = Umgebung (Konturen folgen dem Raum), ring = Wand aus Material
Object.assign(PAL,{
 rufa:{n:'Nadelhügel',e:['#7d5228','#4a2d15'],w:'#4a2f17',f:'#c4965a',l:'#e0b26a'},
 solen:{n:'Rote Erde',e:['#b84a28','#7a2816'],w:'#6a2413',f:'#e59a66',l:'#f2a878'},
 oeco:{n:'Blätternest',e:['#3f7d2c','#23501c'],w:'#2f6423',f:'#b9d980',l:'#e8f7c4'},
 campo:{n:'Holzgänge',e:['#a86a34','#6f3f1a'],w:'#5f3514',f:'#e5b673',l:'#f6d091'},
 polyrh:{n:'Goldsand',e:['#d6a044','#9a6826'],w:'#7d5220',f:'#f2d594',l:'#ffe6a6'},
 eciton:{n:'Lebendes Nest',e:['#4a4a26','#2a2814'],w:'#2e2314',f:'#b48e5e',l:'#6b4524'},
 dorylus:{n:'Dunkle Erde',e:['#4e3022','#291711'],w:'#26140d',f:'#a87652',l:'#b5673a'},
 odonto:{n:'Laub und Moderholz',e:['#7a4a24','#472a16'],w:'#40260f',f:'#cba36c',l:'#e3b074'},
 cephal:{n:'Hohler Ast',e:['#5d5a3c','#38361f'],w:'#5a4020',f:'#dcbf86',l:'#f0d79c'},
 myrmecia:{n:'Heidekies',e:['#c07a44','#80482a'],w:'#6d3d22',f:'#ecc695',l:'#f7d9ac'},
 parapo:{n:'Baumwurzeln',e:['#3f3a22','#231c12'],w:'#2a1c10',f:'#a98458',l:'#8a6a40'}});
PAL.eciton.t='#e0b27c';PAL.dorylus.t='#e79a68';PAL.parapo.t='#d9b57c';
const PK=(R,a)=>a[R()*a.length|0], DRY=['#c9762c','#a8521f','#d99a3e','#8a431c','#b8882e'];
// Linien im gleichen Abstand um den Raum: Maserung, Schichten
const kontur=(x,S,L)=>{for(const [w,c] of L){x.strokeStyle=c;x.lineWidth=w*2*S.ts;x.stroke(S.cave);}};
function env(k,x,S,R,h){k=PAL[k].env||k;const {W,ts}=S,N=W*h/ts/ts,E=(d,f)=>{for(let i=0;i<N*d;i++)f(R()*W,R()*h,i);};x.save();x.lineJoin=x.lineCap='round';
 const wave=(st,c,w,am)=>{for(let y=0;y<h;y+=ts*st){x.strokeStyle=c;x.lineWidth=ts*w;x.beginPath();x.moveTo(0,y);for(let q=0;q<=W;q+=ts*.4)x.lineTo(q,y+Math.sin(q/ts*.8+y)*ts*am);x.stroke();}};
 if(k==='rufa')E(16,(a,b)=>D.needle(x,a,b,ts*(.13+R()*.12),R()*3.14,PK(R,['#a8702e','#8a5521','#c8944a','#6a3e18','#6f7f34'])));
 if(k==='solen'){E(7,(a,b)=>el(x,a,b,ts*(.03+R()*.05),ts*(.03+R()*.04),0,PK(R,['#d9683c','#8a2f18','#ee8a58','#5e1c0e'])));}
 if(k==='oeco')E(3,(a,b)=>D.leaf(x,a,b,ts*(.35+R()*.2),R()*6.28,PK(R,['#3f8a2c','#2f7322','#54a038'])));
 if(k==='campo'){for(let i=26;i>0;i--)kontur(x,S,[[i*.085,i%2?(i%6===1?'#7a4319':'#b87a40'):'#a4642e']]);E(.5,(a,b)=>el(x,a,b,ts*.3,ts*.025,.05,'rgba(60,28,8,.45)'));}
 if(k==='polyrh'){wave(.3,'rgba(255,232,160,.4)',.07,.07);wave(.52,'rgba(130,80,25,.3)',.05,.09);E(14,(a,b)=>el(x,a,b,ts*.022,ts*.02,0,PK(R,['#fff0b8','#a87326','#ffd768'])));}
 if(k==='eciton')E(5,(a,b)=>D.leaf(x,a,b,ts*(.16+R()*.14),R()*6.28,PK(R,['#5a6a2c','#6a4a20','#3f5a28','#80602a'])));
 if(k==='dorylus')E(9,(a,b)=>{const r=ts*(.05+R()*.08);el(x,a,b+r*.4,r*1.1,r*.8,0,'rgba(10,4,2,.6)');el(x,a,b,r,r*.75,0,PK(R,['#6a412c','#573322','#7d4d32']));});
 if(k==='odonto'){for(let y=0;y<h;y+=ts*.3)for(let q=0;q<W;q+=ts*.55)D.leaf(x,q+R()*ts*.5,y+R()*ts*.2,ts*(.32+R()*.14),(R()-.5)*.9,PK(R,DRY));}
 if(k==='cephal'){E(5,(a,b)=>D.leaf(x,a,b,ts*(.12+R()*.1),R()*6,PK(R,['#5f7434','#4c5e2a','#74843e'])));kontur(x,S,[[1.0,'#1f160a'],[.95,'#5a4a30'],[.86,'#77644a'],[.74,'#4d3d26'],[.66,'#6d583a'],[.54,'#35260f'],[.49,'#c99d5c'],[.38,'#b58546'],[.3,'#ddb878'],[.18,'#c99d5c']]);}
 if(k==='myrmecia'){wave(.6,'rgba(255,210,150,.2)',.1,.06);E(6,(a,b)=>D.stone(x,a,b,ts*(.03+R()*.06),R()*3,PK(R,['#d9a878','#9a6242','#e8c8a0','#7a4a38'])));}
 if(k==='parapo')E(3,(a,b)=>el(x,a,b,ts*(.08+R()*.1),ts*(.05+R()*.05),R()*3,PK(R,['#4f5a28','#33401c','#5a4426'])));
 x.restore();}
decor=function(k,x,W,H,ts,R,zone){k=PAL[k].env||k;const N=W*H/ts/ts,E=(d,f)=>{for(let i=0;i<N*d;i++)f(R()*W,R()*H);};if(zone===0)return;const f=zone===2;
 if(k==='rufa')E(f?2:6,(a,b)=>D.needle(x,a,b,ts*.12,R()*3.1,f?'rgba(130,80,30,.45)':PK(R,['#7a4d20','#96632a'])));
 if(k==='campo'||k==='cephal')for(let y=0;y<H;y+=ts*.16){x.strokeStyle=f?'rgba(150,90,35,.22)':'rgba(30,14,4,.4)';x.lineWidth=ts*.035;x.beginPath();x.moveTo(0,y);for(let q=0;q<=W;q+=ts*.4)x.lineTo(q,y+Math.sin(q/ts+y)*ts*.05);x.stroke();}
 if(k==='campo'&&f)E(5,(a,b)=>el(x,a,b,ts*.035,ts*.022,R()*3,'#fff0cc'));
 if(k==='oeco')E(f?.7:3,(a,b)=>D.leaf(x,a,b,ts*.3,R()*.8,f?'rgba(150,200,90,.35)':'#3a7a2a'));
 if(k==='odonto')E(f?.6:3,(a,b)=>D.leaf(x,a,b,ts*.2,R()*3,f?'rgba(180,110,50,.4)':PK(R,['#6a3a18','#7d4a20'])));
 if(k==='polyrh'&&f)E(9,(a,b)=>el(x,a,b,ts*.022,ts*.018,0,'#fff6cc'));
 if((k==='myrmecia'||k==='solen'||k==='dorylus')&&f)E(4,(a,b)=>el(x,a,b,ts*.04,ts*.03,0,'rgba(120,50,20,.32)'));};
// Punkte rund um den Raum mit Richtung nach außen, Ecken leicht nach innen gerundet
function rand(S,b,st){const own=new Set(b.cells.map(String)),op=new Set(S.open.map(String)),P=[],free=(a,c)=>!op.has(a+','+c);
 for(const [a,c] of b.cells)for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){if(!free(a+dx,c+dy))continue;for(let t=st/2;t<1;t+=st){let u=a+.5+dx*.5+(dy?t-.5:0),v=c+.5+dy*.5+(dx?t-.5:0),nx=dx,ny=dy;
   const e=t<.38?-1:t>.62?1:0,k=e?(Math.abs(t-.5)-.12)/.38:0;if(e){const sx=dy?e:0,sy=dx?e:0;if(free(a+sx,c+sy)){u-=dx*.24*k*k;v-=dy*.24*k*k;nx+=sx*k;ny+=sy*k;const l=Math.hypot(nx,ny);nx/=l;ny/=l;}}
   P.push({x:S.X(u),y:S.Y(v),nx,ny,a:Math.atan2(ny,nx)+1.57});}}
 return P;}
const wurzel=(p,w,c)=>{for(const [k,z] of [['#120a05',w*1.35],[c,w],['rgba(255,220,170,.22)',w*.25]]){ctx.strokeStyle=k;ctx.lineWidth=z;ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)ctx.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);ctx.stroke();}};
props=function(S,b){const ts=S.ts,R=mulberry32(b.cells.length*7+b.k.length),k=b.k,x=ctx,r=(st,f)=>rand(S,b,st).forEach(f),O=(p,d)=>[p.x+p.nx*d*ts,p.y+p.ny*d*ts];x.save();x.lineCap=x.lineJoin='round';
 if(k==='rufa'){for(let l=0;l<4;l++)r(.09,p=>{const [a,c]=O(p,.42-l*.1+R()*.06);D.needle(x,a,c,ts*(.2+R()*.1),p.a+(R()-.5)*1.1,PK(R,['#d8a050','#b87830','#8a5420','#e6bc74','#7f8f3a','#5e3a16']));});r(.5,(p,i)=>{if(i%3)return;const [a,c]=O(p,.4);x.lineWidth=2;el(x,a,c,ts*.1,ts*.12,0,'#ffb02a','#7a3a06');el(x,a-ts*.03,c-ts*.04,ts*.03,ts*.03,0,'#fff2c0');});}
 if(k==='solen'){r(.12,p=>{for(let i=0;i<2;i++){const [a,c]=O(p,.1+i*.13+R()*.05),q=ts*(.065+R()*.03);x.lineWidth=1.3;el(x,a,c,q,q*.9,0,PK(R,['#e8784a','#c9502c','#f09a68']),'#551a0c');}});r(.5,(p,i)=>{if(i%2)return;const [a,c]=O(p,.62);x.lineWidth=2.5;el(x,a,c,ts*.27,ts*.19,0,'#4a160a','#f09a68');for(let j=0;j<3;j++)IC.ei(x,a+(j-1)*ts*.1,c+ts*.07,ts*.05);});}
 if(k==='oeco'){const L=[];r(.25,(p,i)=>L.push([p,i]));for(const [p,i] of L.filter(q=>q[1]%2).concat(L.filter(q=>!(q[1]%2)))){const [a,c]=O(p,.3);D.leaf(x,a,c,ts*.52,p.a+(i%2?.22:-.22),['#5fb83c','#7ecb4a','#4aa032'][i%3]);}r(.25,p=>{const [a,c]=O(p,.16);x.strokeStyle='#fffdf0';x.lineWidth=ts*.035;for(let j=-1;j<2;j++){const u=a+Math.cos(p.a)*j*ts*.075,v=c+Math.sin(p.a)*j*ts*.075;x.beginPath();x.moveTo(u-p.nx*ts*.1,v-p.ny*ts*.1);x.lineTo(u+p.nx*ts*.1+Math.cos(p.a)*ts*.05,v+p.ny*ts*.1+Math.sin(p.a)*ts*.05);x.stroke();}});}
 if(k==='campo'){r(.5,(p,i)=>{if(p.ny<.5)return;const [a,c]=O(p,-.16);for(let j=0;j<12;j++)el(x,a+(R()-.5)*ts*.45,c-R()*ts*.07,ts*.035,ts*.024,R()*3,PK(R,['#ffe9b8','#f2cd88','#fff6dc']));});}
 if(k==='polyrh'){r(.5,(p,i)=>{if(p.ny<-.6&&i%2){const a=p.x,c=p.y-ts*1.15,g=i%4<2?1:-1;wurzel([a,c,a+g*ts*.25,c+ts*.5,a+g*ts*.05,c+ts*.98],ts*.1,'#8a5a2a');wurzel([a+g*ts*.13,c+ts*.45,a+g*ts*.4,c+ts*.55,a+g*ts*.45,c+ts*.9],ts*.05,'#8a5a2a');}});r(.1,p=>{const [a,c]=O(p,.1+R()*.12);el(x,a,c,ts*.055,ts*.045,0,PK(R,['#ffe08a','#f6c650','#c98f2e','#fff2c0']),'rgba(110,65,10,.6)');});}
 if(k==='eciton'){for(const d of [.5,.17])r(.34,(p,i)=>{const [a,c]=O(p,d);underAnt(a,c,p.a+(i%2?3.14:0)+(R()-.5)*.35,ts*.62/15*1.08,d>.3?'#5a3418':SPECIES.eciton.col,'eciton','soldier');});}
 if(k==='dorylus'){r(.16,p=>{for(let j=1;j>=0;j--){const [a,c]=O(p,.13+j*.18+R()*.04),q=ts*(.12+R()*.03);x.lineWidth=1.8;el(x,a,c,q,q*.85,R(),['#7d4a2c','#5c3420'][j],'#1a0c06');}});r(.5,(p,i)=>{if(p.ny<.5)return;const [a,c]=O(p,.62);underAnt(a,c,0,ts*.5/15*1.08,SPECIES.dorylus.col,'dorylus','worker');});}
 if(k==='odonto'){for(let l=1;l>=0;l--)r(.24,p=>{const [a,c]=O(p,.16+l*.25);D.leaf(x,a,c,ts*.42,p.a+(R()-.5)*.8,PK(R,DRY));});r(1,p=>{if(p.ny>.5){const [a,c]=O(p,.55);x.lineWidth=2.5;x.fillStyle='#6b4a2c';x.strokeStyle='#26160a';x.beginPath();x.roundRect(a-ts*.46,c-ts*.14,ts*.92,ts*.32,ts*.1);x.fill();x.stroke();x.strokeStyle='rgba(230,180,110,.5)';x.lineWidth=1.5;for(const j of [-.03,.06]){x.beginPath();x.moveTo(a-ts*.36,c+ts*j);x.lineTo(a+ts*.3,c+ts*j);x.stroke();}D.shroom(x,a+ts*.2,c-ts*.1,ts*.12,'#f0dcb4');}});}
 if(k==='cephal'){r(.5,(p,i)=>{if(i%3===1)return;const [a,c]=O(p,.78);for(let j=0;j<4;j++)el(x,a+(R()-.5)*ts*.36,c+(R()-.5)*ts*.14,ts*.085,ts*.065,0,PK(R,['#a9c47a','#c8dba0','#7f9c52']));});
  const xs=b.cells.map(c=>c[0]),l=b.cells.filter(c=>c[0]===Math.min(...xs)).pop(),a=S.X(l[0]-.06),c=S.Y(l[1]+.5);x.lineWidth=ts*.13;el(x,a,c,ts*.36,ts*.52,0,'#1a1006','#d9b271');x.lineWidth=2.5;el(x,a,c,ts*.27,ts*.38,0,'#2c3d30','#0c130d');el(x,a-ts*.07,c-ts*.15,ts*.12,ts*.08,-.4,'rgba(190,220,190,.5)');for(const j of [-1,1])el(x,a-ts*.02,c+j*ts*.21,ts*.045,ts*.045,0,'#e8f0d0');}
 if(k==='myrmecia'){r(.24,p=>{const [a,c]=O(p,.24+R()*.06);D.stone(x,a,c,ts*(.15+R()*.05),p.a,PK(R,['#e6b98c','#b87850','#f0d4ae','#9a5a40']));});r(.5,(p,i)=>{if(i%3)return;const [a,c]=O(p,.66);D.leaf(x,a,c,ts*.38,p.a+.5,PK(R,['#8fa67a','#a9b98c']));D.leaf(x,a+ts*.12,c+ts*.1,ts*.3,p.a-.4,'#c96f4a');});}
 if(k==='parapo'){const C=b.cells.map(c=>c[0]),Q=b.cells.map(c=>c[1]),x0=S.X(Math.min(...C)),x1=S.X(Math.max(...C)+1),y0=S.Y(Math.min(...Q)),y1=S.Y(Math.max(...Q)+1),m=(x0+x1)/2,c='#7a5230',z=ts;
  x.save();x.beginPath();const up=S.bio.length>2?.52:1.05;x.rect(x0-z*1.1,y0-z*up,x1-x0+z*2.2,y1-y0+z*(up+.95));x.clip();
  wurzel([m,y0-z*1.3,m+z*.2,y0-z*.5,x1-z*.2,y0-z*.32,x1+z*.5,y0,x1+z*.42,y1+z*1.2],z*.42,c);wurzel([m-z*.2,y0-z*1.3,m-z*.4,y0-z*.5,x0+z*.3,y0-z*.32,x0-z*.4,y0-z*.1,x0-z*.75,y0+z*.75],z*.38,'#6a4526');
  wurzel([x1+z*.42,y1-z*.3,x1,y1+z*.36,m,y1+z*.3,x0+z*.2,y1+z*.28,x0-z*.4,y1+z*.9],z*.26,'#86603a');wurzel([m,y0-z*.45,m+z*.3,y0-z*.2,m+z*.18,y0+z*.32],z*.09,'#8a6238');wurzel([x0+z*.5,y0-z*.3,x0+z*.4,y0,x0+z*.55,y0+z*.26],z*.07,'#8a6238');
  for(let j=0;j<22;j++)el(x,x0+(x1-x0)*R(),y0-z*(.42+R()*.12),z*.08,z*.055,0,PK(R,['#7fa03a','#9cbc4c','#5f7f2c']));x.restore();}
 x.restore();};

// Räume für Insekten, Kreuzungen und Mutationen. PAL.x.env = Grund von einem Elternteil, bio.ring = Wand vom anderen
Object.assign(PAL,{
 wasp:{n:'Papierwaben',e:['#a8956e','#6f5d40'],w:'#5e4d34',f:'#e8d9b0',l:'#f6ebcb'},
 termite:{n:'Lehmtürme',e:['#c08a52','#855527'],w:'#6a4220',f:'#edca94',l:'#f6d9ab'},
 stag:{n:'Morsches Holz',e:['#6e3f24','#3f2212'],w:'#3a1f10',f:'#c08a58',l:'#d79a62'},
 bombard:{n:'Unter Steinen',e:['#5f6a70','#363d42'],w:'#2e3438',f:'#b9b09c',l:'#d6cdb8'},
 mantis:{n:'Hohes Gras',e:['#5c8a34','#34561c'],w:'#2f4a1a',f:'#c9d48c',l:'#e2ecab'},
 locust:{n:'Trockene Steppe',e:['#d2b060','#97763a'],w:'#73562a',f:'#f0dca0',l:'#fbecb8'},
 firebug:{n:'Lindenlaub',e:['#8a5a2c','#50321a'],w:'#46290f',f:'#d8ad74',l:'#eec088'}});
const env0=env;env=function(k,x,S,R,h){const {W,ts}=S,N=W*h/ts/ts,E=(d,f)=>{for(let i=0;i<N*d;i++)f(R()*W,R()*h,i);},q=PAL[k].env||k;x.save();x.lineJoin=x.lineCap='round';
 if(q==='wasp'){for(let i=12;i>0;i--)kontur(x,S,[[i*.13,i%2?'#b7a47c':'#97835c']]);E(4,(a,b)=>el(x,a,b,ts*.16,ts*.015,R()*.6,'rgba(80,62,36,.4)'));}
 else if(q==='termite'){E(7,(a,b)=>el(x,a,b,ts*(.03+R()*.05),ts*(.03+R()*.04),0,PK(R,['#d9a468','#a06c36','#e8bc84'])));}
 else if(q==='stag'){for(let y=0;y<h;y+=ts*.15){x.strokeStyle=PK(R,['#5a311a','#83502e','#4a2714']);x.lineWidth=ts*.08;x.beginPath();x.moveTo(0,y);for(let u=0;u<=W;u+=ts*.4)x.lineTo(u,y+Math.sin(u/ts*.9+y*.03)*ts*.1);x.stroke();}E(1.2,(a,b)=>el(x,a,b,ts*(.1+R()*.2),ts*.05,.05,'#2c160a'));}
 else if(q==='bombard')E(3,(a,b)=>D.stone(x,a,b,ts*(.1+R()*.14),R()*3,PK(R,['#7f8b92','#59646a','#98a2a6','#6d665c'])));
 else if(q==='mantis')E(9,(a,b)=>{x.strokeStyle=PK(R,['#7fb440','#4d7a26','#a2cf5c']);x.lineWidth=ts*.05;x.beginPath();x.moveTo(a,b+ts*.4);x.quadraticCurveTo(a,b,a+(R()-.5)*ts*.4,b-ts*.4);x.stroke();});
 else if(q==='locust'){E(9,(a,b)=>el(x,a,b,ts*.03,ts*.025,0,PK(R,['#f2dc98','#a88442'])));E(1.6,(a,b)=>{x.strokeStyle='#8c9a3a';x.lineWidth=ts*.04;for(const j of [-1,0,1]){x.beginPath();x.moveTo(a,b);x.lineTo(a+j*ts*.12,b-ts*.28);x.stroke();}});}
 else if(q==='firebug')E(5,(a,b)=>D.leaf(x,a,b,ts*(.24+R()*.12),R()*6,PK(R,['#b98a34','#8f6a28','#a8542a'])));
 x.restore();if(!['wasp','termite','stag','bombard','mantis','locust','firebug'].includes(q))env0(k,x,S,R,h);if(PAL[k].glow)E(.9,(a,b)=>{const z=x.createRadialGradient(a,b,0,a,b,ts*.55);z.addColorStop(0,C(PAL[k].glow,.75));z.addColorStop(1,C(PAL[k].glow,0));x.fillStyle=z;x.fillRect(a-ts,b-ts,ts*2,ts*2);el(x,a,b,ts*.05,ts*.05,0,'#fff');});};
const props0=props;props=function(S,b){const ts=S.ts,R=mulberry32(b.cells.length*5+b.k.length),k=b.k,x=ctx,r=(st,f)=>rand(S,b,st).forEach(f),O=(p,d)=>[p.x+p.nx*d*ts,p.y+p.ny*d*ts];x.save();x.lineCap=x.lineJoin='round';
 const hex=(a,c,s,f)=>{x.beginPath();for(let i=0;i<6;i++)x.lineTo(a+Math.cos(i*1.047+.52)*s,c+Math.sin(i*1.047+.52)*s);x.closePath();x.fillStyle=f;x.fill();x.strokeStyle='#4a371c';x.lineWidth=2;x.stroke();};
 if(k==='wasp'){for(let l=1;l>=0;l--)r(.25,(p,i)=>{const [a,c]=O(p,.17+l*.24),z=l?Math.cos(p.a)*ts*.125:0,w=l?Math.sin(p.a)*ts*.125:0;hex(a+z,c+w,ts*.15,(i+l)%3?'#f3e6bf':'#c9b384');if((i+l)%3)el(x,a+z,c+w,ts*.07,ts*.06,0,(i+l)%3===1?'#5a4526':'#fffdf2');});}
 else if(k==='termite')r(.25,(p,i)=>{const [a,c]=O(p,.26),q=ts*(.2+R()*.06);x.lineWidth=2;el(x,a,c,q,q*.8,p.a,PK(R,['#d99f60','#c88a4a','#e6b67c']),'#4a2c12');if(i%2)el(x,a,c,q*.4,q*.36,0,'#3a200c');});
 else if(k==='stag'){r(.5,(p,i)=>{const [a,c]=O(p,.3);x.save();x.translate(a,c);x.rotate(p.a);x.fillStyle=['#8a5530','#734424','#9c6238'][i%3];x.strokeStyle='#241006';x.lineWidth=2.4;x.beginPath();x.roundRect(-ts*.3,-ts*.17,ts*.6,ts*.34,ts*.07);x.fill();x.stroke();x.strokeStyle='rgba(240,190,130,.4)';x.lineWidth=1.6;for(const j of [-.06,.05]){x.beginPath();x.moveTo(-ts*.22,j*ts);x.lineTo(ts*.2,j*ts);x.stroke();}x.restore();});r(.5,(p,i)=>{if(i%3||p.ny>.5)return;const [a,c]=O(p,.5);D.shroom(x,a,c+ts*.12,ts*.15,'#d9803a');});}
 else if(k==='bombard')r(.34,(p,i)=>{const [a,c]=O(p,.3);x.lineWidth=2;D.stone(x,a,c,ts*(.21+R()*.07),p.a,['#8d9aa2','#66737a','#a9b2b4'][i%3]);el(x,a,c,ts*.25,ts*.19,p.a,null,'#1f2629');});
 else if(k==='mantis')r(.08,p=>{const [a,c]=O(p,.05),l=.35+R()*.3;x.strokeStyle=PK(R,['#8fc64a','#5f9430','#b5dc6e']);x.lineWidth=ts*.06;x.beginPath();x.moveTo(a,c);x.quadraticCurveTo(a+p.nx*ts*l*.6,c+p.ny*ts*l*.6,a+p.nx*ts*l+(R()-.5)*ts*.3,c+p.ny*ts*l+(R()-.5)*ts*.3);x.stroke();});
 else if(k==='locust')r(.2,p=>{const [a,c]=O(p,.1);for(let j=-1;j<2;j++){x.strokeStyle=PK(R,['#c9a23e','#a8b04a','#e6c868']);x.lineWidth=ts*.045;x.beginPath();x.moveTo(a,c);x.lineTo(a+p.nx*ts*.4+Math.cos(p.a)*j*ts*.13,c+p.ny*ts*.4+Math.sin(p.a)*j*ts*.13);x.stroke();}});
 else if(k==='firebug')r(.25,(p,i)=>{const [a,c]=O(p,.26);D.leaf(x,a,c,ts*.36,p.a+(R()-.5)*.6,['#c79a3c','#a5602a','#8f7a30'][i%3]);if(i%2){const [u,v]=O(p,.2);x.lineWidth=1.6;el(x,u,v,ts*.08,ts*.08,0,'#d9c08a','#4a3010');}});
 else {x.restore();return props0(S,b);}x.restore();};
const rich=(c,x,y,a,w,o={})=>{ctx.save();ctx.translate(x,y);el(ctx,0,w*.1,w*.4,w*.2,0,'rgba(30,12,4,.3)');if(o.glow){const g=ctx.createRadialGradient(0,0,0,0,0,w*.75);g.addColorStop(0,C(o.glow,.75));g.addColorStop(1,C(o.glow,0));ctx.fillStyle=g;ctx.fillRect(-w,-w,w*2,w*2);}ctx.rotate(a);ctx.imageSmoothingQuality='high';const k=w*1.6;ctx.drawImage(c,-k/2,-k/2,k,k);ctx.restore();};
const INS=(k,x,y,a,w)=>rich(insSprite(k,2,0),x,y,a,w), GENC={}, HY=(id,x,y,a,w,o)=>rich(GENC[id]=GENC[id]||GEN.draw(HYB[id],110),x,y,a+1.57,w*1.12,o);
const g0=o=>GEN.G0(o);
const HYB={
 fw:g0({size:.4,long:.5,waist:.9,armor:.2,jaw:.3,leg:.5,wing:.85,sting:.85,hue:.02,hue2:.13,lum:.6,pat:.9}),
 rh:g0({size:.9,long:.45,waist:.5,armor:.8,jaw:.95,leg:.15,hue:.03,hue2:.04,lum:-.45,pat:.3}),
 bf:g0({size:.6,long:.4,waist:.1,armor:.7,jaw:.15,leg:.1,hue:.56,hue2:.02,lum:.35,pat:.6}),
 wald:g0({size:.5,long:.45,waist:.9,armor:.3,jaw:.4,leg:.3,hue:.04,hue2:.03,lum:.3,pat:.1}),
 glow:g0({size:.5,long:.45,waist:.9,armor:.3,jaw:.4,leg:.3,hue:.04,hue2:.47,lum:.42,pat:.6}),
 geist:g0({size:.5,long:.45,waist:.9,armor:.3,jaw:.4,leg:.3,hue:.1,hue2:.02,lum:1.55,pat:.1}),
 riese:g0({size:1.1,long:.5,waist:.8,armor:.5,jaw:.7,leg:.3,hue:.03,hue2:.05,lum:.22,pat:.1}),
 dorn:g0({size:.5,long:.45,waist:.9,armor:.65,jaw:.4,leg:.3,spike:1,hue:.04,hue2:.1,lum:.35,pat:.35})};

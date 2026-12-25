// Skizzen in der echten Engine: neue Welt aus Blender. W3 = geladene Bilder
const mus=(x,i,s,a=0,b=0)=>{const p=x.createPattern(i,'repeat');p.setTransform(new DOMMatrix().translate(a,b).scale(s));return p;};
const L2=(w,h)=>mkCv(w,h);
// Höhle: Umriss aus Räumen, Kante unregelmäßig
function hoehle(R,W,H){const q=2,[m,x]=L2(W/q,H/q);x.scale(1/q,1/q);x.fillStyle=x.strokeStyle='#fff';x.lineCap=x.lineJoin='round';for(const r of R){if(r.p){x.lineWidth=r.w;x.beginPath();r.p.forEach((o,i)=>x[i?'lineTo':'moveTo'](...o));x.stroke();}else{x.beginPath();x.roundRect(r.x,r.y,r.b,r.h,r.r||46);x.fill();}}
 const [n,y]=L2(W/q,H/q);y.filter='blur(5px)';y.drawImage(m,0,0);const d=y.getImageData(0,0,W/q,H/q),D=d.data,w=W/q;for(let j=0;j<H/q;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4,v=D[k+3]/255+(vnoise(i/9,j/9,3)-.5)*.5+(vnoise(i/3,j/3,8)-.5)*.16;D[k]=D[k+1]=D[k+2]=255;D[k+3]=Math.max(0,Math.min(255,(v-.5)*900+128));}y.filter='none';y.putImageData(d,0,0);return n;}
const form=(M,W,H,f)=>{const [c,x]=L2(W*2,H*2);x.scale(2,2);f(x);x.globalCompositeOperation='destination-in';x.drawImage(M,0,0,W,H);return c;};
function nestSkizze(x,W,H0){const H=H0+52;x.save();x.translate(0,-52);const T=performance.now()/1000;
 const RA=[{p:[[430,-20],[424,60],[436,120],[425,190]],w:50},{x:300,y:178,b:252,h:124,r:52},{p:[[310,250],[250,262],[215,258]],w:44},{x:22,y:196,b:196,h:112,r:48},{p:[[540,240],[600,236],[640,240]],w:44},{x:628,y:168,b:186,h:118,r:50}];
 const M=hoehle(RA,W,H);
 x.fillStyle=mus(x,W3.erdwand,.42);x.fillRect(0,0,W,H);let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(255,214,150,.16)');g.addColorStop(.45,'rgba(60,24,10,.1)');g.addColorStop(1,'rgba(24,8,16,.62)');x.fillStyle=g;x.fillRect(0,0,W,H);
 // Kante: dunkler Hof in der Erde, helle Bruchkante unten
 const far=(c)=>form(M,W,H,y=>{y.fillStyle=c;y.fillRect(0,0,W,H);});const du=far('#2a1108'),he=far('#e8b880');x.save();x.globalAlpha=.4;x.filter='blur(6px)';x.drawImage(du,0,0,W,H);x.filter='none';x.globalAlpha=.75;x.drawImage(he,0,4.2,W,H);x.globalAlpha=1;for(let k=0;k<12;k++)x.drawImage(du,C6(k*.5236)*2.1,S6(k*.5236)*2.1,W,H);x.restore();
 // Rückwand mit Revieren
 const innen=form(M,W,H,y=>{y.fillStyle=mus(y,W3.gangwand,.4);y.fillRect(0,0,W,H);y.fillStyle='rgba(54,22,8,.34)';y.fillRect(0,0,W,H);
  const hof=(a,b,r,c,al)=>{const g=y.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,c);g.addColorStop(1,c+'00');y.globalAlpha=al;y.fillStyle=g;y.fillRect(a-r,b-r,2*r,2*r);y.globalAlpha=1;};
  hof(425,225,170,'#ffd9a0',.5);hof(120,240,130,'#ffbe5a',.34);hof(720,215,130,'#ff9a5a',.2);
  const Z=W3.zeug,R=mulberry32(4);
  for(let i=0;i<17;i++){const a=306+i*15+R()*8,l=16+R()*26,k=(R()-.5)*16;if(a>404&&a<452)continue;const P=Z.PP(`M${a} 168C${a+k} ${180+l*.3} ${a-k} ${180+l*.6} ${a+k*.8} ${184+l}`);y.lineCap='round';y.strokeStyle=Z.OL;y.lineWidth=4;y.stroke(P);y.strokeStyle=['#a8743e','#c08c50','#8c5e30'][i%3];y.lineWidth=2;y.stroke(P);}
  {const B=[];for(let i=0;i<34;i++){const a=28+R()*186;B.push([a,196+R()*26+Math.abs(a-120)*.05,R()]);}B.sort((p,q)=>q[1]-p[1]);for(const [a,b,q] of B)Z.blatt(y,a,b,22+q*8,6.4,.9+q*1.5,['#8a7a2c','#b08a38','#6f8a34','#a0682a'][q*4|0],{lw:1.5});}
  for(let i=0;i<118;i++){const a=630+R()*108,b=176+R()*104,q=(R()-.5)*1.2,c=['#a8743a','#c8924c','#8c5c2a','#d8a860'][i%4];y.lineCap='round';for(const [f,w] of[[Z.OL,3.6],[c,1.9]]){y.strokeStyle=f;y.lineWidth=w;y.beginPath();y.moveTo(a,b);y.lineTo(a+C6(q)*19,b+S6(q)*19);y.stroke();}}});
 x.drawImage(innen,0,0,W,H);
 // Schatten der Decke auf der Rückwand
 {const [s,y]=L2(W,H);y.fillStyle='#120602';y.fillRect(0,0,W,H);y.globalCompositeOperation='destination-out';y.filter='blur(9px)';y.drawImage(M,5,13,W,H);y.filter='none';y.globalCompositeOperation='destination-in';y.drawImage(M,0,0,W,H);x.globalAlpha=.82;x.drawImage(s,0,0,W,H);x.globalAlpha=1;}
 // Boden
 const bod=(a,b,y0)=>{return;const w=b-a,k=W3.kante,h=k.height;x.save();x.beginPath();x.rect(a,y0-20,w,40);x.clip();const [t,y]=L2(w*2,60);y.drawImage(k,100,h/2-26,w*2.4,56,0,0,w*2,60);y.globalCompositeOperation='destination-in';const g=y.createLinearGradient(0,0,w*2,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.14,'#000');g.addColorStop(.86,'#000');g.addColorStop(1,'rgba(0,0,0,0)');y.fillStyle=g;y.fillRect(0,0,w*2,60);{const v=y.createLinearGradient(0,14,0,60);v.addColorStop(0,'#000');v.addColorStop(.35,'#000');v.addColorStop(1,'rgba(0,0,0,0)');y.fillStyle=v;y.fillRect(0,0,w*2,60);}x.drawImage(t,a,y0-16,w,30);x.restore();};
 const im=(i,a,b,w,o={})=>{const h=w*i.height/i.width;x.save();x.translate(a,b);if(o.um)x.scale(-1,1);if(o.al)x.globalAlpha=o.al;x.drawImage(i,-w/2,-h*(o.f??1),w,h);x.restore();};
 const sch=(a,b,w)=>{x.save();x.translate(a,b);x.scale(1,.24);const g=x.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,'rgba(20,6,0,.6)');g.addColorStop(1,'rgba(20,6,0,0)');x.fillStyle=g;x.fillRect(-w,-w,2*w,2*w);x.restore();};
 bod(306,548,300);bod(30,214,304);bod(634,810,284);
 // Lager
 x.save();const lg=new Path2D();lg.rect(0,170,232,160);x.clip(lg);x.drawImage(form(M,W,H,y=>y.drawImage(W3.futter,30,232,180,82)),0,0,W,H);x.restore();
 // Königin mit Lehmwiegen
 sch(377,292,72);const kb=koenBild('fertile',2,620,'',3);x.drawImage(kb,300,199,150,104);
 [[452,297,2],[519,297,1],[486,305,0]].forEach(([a,b,k])=>{sch(a,b-4,24);im(W3['wiege'+k],a,b+9,46);});
 // Tiere
 const tier=(sp,a,b,r,w,ph,kl)=>{sch(a+2,b+4,w*.4);twZeig(sp,1,kl!=null?'trag':'lauf',ph,a,b,r,w,x);if(kl!=null)im(W3['kl'+kl],a+C6(r)*w*.44,b+S6(r)*w*.44,14,{f:.5});};
 tier('lasius',428,20,-1.5,38,.2);tier('lasius',424,86,1.55,38,.6,0);tier('lasius',432,150,1.6,38,.1,1);tier('lasius',268,258,3.1,38,.4,0);
 // Baustelle: Wand aus Nadeln wächst von links, Trägerinnen kommen
 tier('rufa',668,262,-.3,46,.3);tier('rufa',700,266,3.4,44,.7);tier('lasius',760,262,3.1,38,.5,2);tier('flavus',728,250,2.7,36,.2,0);tier('lasius',592,240,.05,38,.8,0);
 for(let i=0;i<13;i++){const R=mulberry32(i+9);const [cx2,cy2]=[742+R()*16,206+R()*70];im(W3.kl0,cx2,cy2,3+R()*4,{f:.5,al:.9});}
 x.restore&&0;const v=x.createRadialGradient(W/2,H*.56,H*.5,W/2,H*.56,W*.62);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(14,4,8,.6)');x.fillStyle=v;x.fillRect(0,0,W,H);x.restore();}
const C6=Math.cos,S6=Math.sin;
function wieseSkizze(x,W,H){x.fillStyle=mus(x,W3.wiese,.34,30,10);x.fillRect(0,0,W,H);
 {const [f,y]=L2(W/4,H/4);const d=y.createImageData(W/4,H/4);for(let j=0;j<H/4;j++)for(let i=0;i<W/4;i++){const n=vnoise(i/46,j/46,5)*.7+vnoise(i/18,j/18,9)*.3,k=(j*(W/4|0)+i)*4,h=n>.5;d.data[k]=h?255:18;d.data[k+1]=h?236:44;d.data[k+2]=h?150:40;d.data[k+3]=Math.abs(n-.5)*250;}y.putImageData(d,0,0);x.save();x.globalCompositeOperation='soft-light';x.drawImage(f,0,0,W,H);x.restore();}
 const im=(n,a,b,w,r=0,o={})=>{const i=W3[n],h=w*i.height/i.width;x.save();x.translate(a,b);x.rotate(r);x.globalAlpha=o.al||1;x.drawImage(i,-w/2,-h/2,w,h);x.restore();};
 const fleck=(a,b,r,c,al)=>{const g=x.createRadialGradient(a,b,r*.2,a,b,r);g.addColorStop(0,c);g.addColorStop(1,c+'00');x.globalAlpha=al;x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r);x.globalAlpha=1;};
 // Trampelpfade statt Linien: Erde scheint durch
 const pfad=(P,b)=>{const [m,y]=L2(W,H);y.strokeStyle='#000';y.lineCap='round';y.lineJoin='round';y.filter='blur(7px)';y.lineWidth=b;y.beginPath();y.moveTo(...P[0]);for(let i=1;i<P.length-1;i++)y.quadraticCurveTo(...P[i],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2);y.lineTo(...P[P.length-1]);y.stroke();y.filter='none';y.globalCompositeOperation='source-in';y.fillStyle=mus(y,W3.gangwand,.3);y.fillRect(0,0,W,H);x.globalAlpha=.62;x.drawImage(m,0,0);x.globalAlpha=1;};
 const D1=[[400,226],[340,190],[268,196],[214,150],[150,150]];pfad(D1,26);im('huegel',410,232,176);
 im('farn',60,92,140,.1);im('busch',760,84,160,0);im('busch',812,156,110,.2);im('stein',566,86,120);im('ast',250,322,150,.35);im('blume',318,96,74);im('blume',520,330,80,0);im('pilz',92,300,120);im('farn',668,326,120,.2);im('blume',640,196,54,0);
 im('apfel',128,146,92);im('nuss',548,262,40,-.1);im('nuss',582,280,34,.25);im('beere',700,250,50);im('samen',300,268,46);
 // Duftspur: schwebende Duftwolken, nur ungefähre Richtung
 const Q=[];for(let t=0;t<=1;t+=.004){const n=D1.length-1,i=Math.min(n-1,t*n|0),f=t*n-i,a=D1[i],b=D1[i+1];Q.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]);}
 const R=mulberry32(12);x.save();x.globalCompositeOperation='screen';for(let i=0;i<54;i++){const q=Q[R()*Q.length|0],a=q[0]+(R()-.5)*44,b=q[1]+(R()-.5)*38,r=9+R()*17;const g=x.createRadialGradient(a,b,0,a,b,r);const c=['#8affd0','#d8ffa0','#ffe9a0'][i%3];g.addColorStop(0,c+'50');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r);}
 for(let k=0;k<5;k++){x.beginPath();Q.forEach((q,i)=>{const w=S6(i*.045+k*1.7)*(9+k*2),a=q[0]+w*.5,b=q[1]+w;i?x.lineTo(a,b):x.moveTo(a,b);});x.strokeStyle='rgba(200,255,210,'+(.3-.04*k)+')';x.lineWidth=2.2-k*.3;x.stroke();}for(let i=0;i<40;i++){const q=Q[R()*Q.length|0];x.fillStyle='rgba(240,255,220,.9)';x.beginPath();x.arc(q[0]+(R()-.5)*36,q[1]+(R()-.5)*30,.7+R()*1.1,0,7);x.fill();}x.restore();
 const tier=(sp,a,b,r,w,ph,kl)=>{x.fillStyle='rgba(10,6,0,.34)';x.beginPath();x.ellipse(a+3,b+4,w*.4,w*.16,r,0,7);x.fill();twZeig(sp,1,kl!=null?'trag':'lauf',ph,a,b,r,w,x);if(kl!=null)im('kl'+kl,a+C6(r)*w*.46,b+S6(r)*w*.46,13);};
 [[368,206,-2.6,.1],[326,184,3.0,.5],[288,206,-2.9,.8],[238,170,-2.3,.3],[196,140,3.3,.6]].forEach(q=>tier('lasius',q[0],q[1],q[2],36,q[3]));[[350,212,.6,.2,1],[262,188,.4,.7,0],[176,158,.2,.4,1]].forEach(q=>tier('lasius',q[0],q[1],q[2],36,q[3],q[4]));
 // Fremdes kleines Nest und Trupp auf dem Weg
 im('huegel',786,272,100,0);for(const [a,b,r,s] of[[700,214,-2.9,46],[664,232,-2.8,42],[632,208,-3.0,44],[742,240,-2.7,40]]){x.fillStyle='rgba(10,6,0,.4)';x.beginPath();x.ellipse(a+3,b+4,s*.44,s*.2,r,0,7);x.fill();twZeig('o0',1,'lauf',(a*.013)%1,a,b,r,s,x);}
 const v=x.createRadialGradient(W/2,H*.55,H*.55,W/2,H*.55,W*.64);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(6,14,8,.55)');x.fillStyle=v;x.fillRect(0,0,W,H);}

function lobbySkizze(x,W,H){const im=(n,a,b,w,o={})=>{const i=W3[n]||n,h=w*i.height/i.width;x.save();x.translate(a,b);if(o.um)x.scale(-1,1);x.globalAlpha=o.al||1;x.drawImage(i,-w/2,-h*(o.f??1),w,h);x.restore();};
 const Y=128;let g=x.createLinearGradient(0,0,0,Y);g.addColorStop(0,'#4aa6e6');g.addColorStop(.7,'#a8dcf4');g.addColorStop(1,'#ffe9bc');x.fillStyle=g;x.fillRect(0,0,W,Y+10);
 g=x.createRadialGradient(610,34,4,610,34,120);g.addColorStop(0,'rgba(255,250,214,1)');g.addColorStop(.13,'rgba(255,240,170,.95)');g.addColorStop(.2,'rgba(255,232,150,.4)');g.addColorStop(1,'rgba(255,230,150,0)');x.fillStyle=g;x.fillRect(480,0,260,Y+10);
 for(const [a,b,w,al] of[[150,52,150,1],[402,34,118,.95],[716,60,140,1],[20,70,96,.9],[560,26,70,.85]])im('wolke',a,b,w,{al,f:.5});
 for(const [y,h,c,f] of[[98,20,'#8fc0c4',.011],[108,14,'#6fa882',.019]]){x.fillStyle=c;x.beginPath();x.moveTo(0,Y+8);for(let i=0;i<=W;i+=6)x.lineTo(i,y-S6(i*f+h)*h*.6-S6(i*f*2.3)*h*.3);x.lineTo(W,Y+8);x.fill();}
 const B=W3.fbaum;if(B){im(B,262,Y+3,74);im(B,742,Y+3,100,{um:1});im(B,60,Y+5,160);}
 im('buschs',158,Y+7,62);im('buschs',812,Y+7,70,{um:1});im('farns',300,Y+5,60);im('farns',610,Y+5,56);
 // Erde wie im Spiel
 x.fillStyle=mus(x,W3.erdwand,.42);x.save();x.beginPath();x.rect(0,Y,W,H);x.clip();x.fillRect(0,0,W,H);g=x.createLinearGradient(0,Y,0,H);g.addColorStop(0,'rgba(255,214,150,.2)');g.addColorStop(1,'rgba(20,6,14,.6)');x.fillStyle=g;x.fillRect(0,0,W,H);x.restore();
 const RA=[{p:[[422,118],[420,170],[422,210]],w:54},{x:306,y:196,b:232,h:120,r:58},{p:[[330,232],[270,206],[230,200]],w:26},{x:96,y:166,b:150,h:84,r:40},{p:[[330,290],[260,306],[232,306]],w:26},{x:84,y:276,b:158,h:82,r:40},{p:[[520,232],[580,206],[610,200]],w:26},{x:602,y:166,b:150,h:84,r:40},{p:[[520,290],[580,306],[610,306]],w:26},{x:604,y:276,b:158,h:82,r:40}];
 const M=hoehle(RA,W,H),far=c=>form(M,W,H,y=>{y.fillStyle=c;y.fillRect(0,0,W,H);}),du=far('#1a0a04'),he=far('#e2b078');x.save();x.globalAlpha=.4;x.filter='blur(6px)';x.drawImage(du,0,0,W,H);x.filter='none';x.globalAlpha=.75;x.drawImage(he,0,4,W,H);x.globalAlpha=1;for(let k=0;k<12;k++)x.drawImage(du,C6(k*.5236)*2.1,S6(k*.5236)*2.1,W,H);x.restore();
 x.drawImage(form(M,W,H,y=>{y.fillStyle=mus(y,W3.gangwand,.4);y.fillRect(0,0,W,H);y.fillStyle='rgba(54,22,8,.3)';y.fillRect(0,0,W,H);for(const [a,b,r,c,al] of[[422,160,150,'#fff2c0',1],[422,262,150,'#ffc668',.85],[170,208,100,'#b6d860',.6],[678,208,100,'#ffb43a',.8],[164,318,100,'#ff7a3a',.7],[684,318,100,'#ffd890',.75]]){const q=y.createRadialGradient(a,b,0,a,b,r);q.addColorStop(0,c);q.addColorStop(1,c+'00');y.globalAlpha=al;y.fillStyle=q;y.fillRect(a-r,b-r,2*r,2*r);}}),0,0,W,H);
 {const [s,y]=L2(W,H);y.fillStyle='#120602';y.fillRect(0,0,W,H);y.globalCompositeOperation='destination-out';y.filter='blur(8px)';y.drawImage(M,4,11,W,H);y.filter='none';y.globalCompositeOperation='destination-in';y.drawImage(M,0,0,W,H);x.globalAlpha=.8;x.drawImage(s,0,0,W,H);x.globalAlpha=1;}
 // Rasen oben, Hügel, Ameisen auf der Wiese
 const ra=W3.rasen;for(let i=-1;i<4;i++)x.drawImage(ra,i*256,Y-24,257,38);{const h=W3.hseite;x.drawImage(h,0,0,h.width,h.height*.86,334,Y-58,176,176*h.height*.86/h.width);};
 const s=x.fillStyle;for(const [a,b,w,um] of[[262,Y-8,30,0],[300,Y-9,30,0],[338,Y-14,30,0],[566,Y-8,34,1],[520,Y-9,30,1]])im('ganz',a,b+7,w*1.5,{um});im('nuss',640,Y-3,17);im('blume',372-150,Y-4,34);
 const kb=koenBild('karmina',3,700,'',3)||0;const qb=koenBild('fertile',3,700,'',3);x.fillStyle='rgba(20,6,0,.5)';x.beginPath();x.ellipse(424,306,84,9,0,0,7);x.fill();x.drawImage(qb,330,178,190,132);
 const T=(sp,a,b,w,r)=>{const c=tierBild(sp,3,420);if(c){x.save();x.translate(a,b);x.rotate(r);x.drawImage(c,-w/2,-w/2,w,w);x.restore();}};T('rufa',146,320,62,0);T('campo',188,320,66,3.14);
 const kr=(k,a,r)=>{x.save();x.translate(a,214);x.rotate(r);x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=6;x.fillStyle='#e8c88a';x.beginPath();x.roundRect(-17,-24,34,48,5);x.fill();x.shadowBlur=0;x.fillStyle='#5a3a1c';x.beginPath();x.roundRect(-14.5,-21.5,29,43,4);x.fill();const c=tierBild(k,2,220);if(c)x.drawImage(c,-20,-20,40,40);x.restore();};kr('lasius',146,-.24);kr('rufa',170,0);kr('campo',194,.24);
 for(const [k,a,b,w] of (window.SY||[]))x.drawImage(k,a-w/2,b-w/2,w,w);const sh=(t,a,b)=>{x.font='900 15px Baloo2,"Baloo 2",sans-serif';x.font='900 15px '+getComputedStyle(document.body).fontFamily;x.textAlign='center';x.lineWidth=4;x.lineJoin='round';x.strokeStyle='#2a1008';x.strokeText(t,a,b);x.fillStyle='#fff3d2';x.fillText(t,a,b);};sh('Karten',170,184);sh('Schatzkammer',678,184);sh('Duell',164,294);sh('Aufgaben',684,294);x.save();x.translate(684,328);x.rotate(-.06);x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=5;x.shadowOffsetY=2;let pg=x.createLinearGradient(0,-24,0,24);pg.addColorStop(0,'#fff0c8');pg.addColorStop(1,'#d8b070');x.fillStyle=pg;x.beginPath();x.roundRect(-19,-24,38,48,4);x.fill();x.shadowColor='transparent';for(let i=0;i<3;i++){x.lineCap='round';x.lineWidth=3;x.strokeStyle='#4f9a2c';x.beginPath();x.moveTo(-14,-13+i*13);x.lineTo(-11,-10+i*13);x.lineTo(-6,-16+i*13);x.stroke();x.strokeStyle='#8a5a30';x.beginPath();x.moveTo(-1,-12+i*13);x.lineTo(13,-12+i*13);x.stroke();}x.restore();
}
const verletzt=(sp,st,bein,fu,px)=>{const alt=window.twBein;let n=0;const b0=twBein;const [c,x]=L2(px,px);const t=twT(sp,st),s=px/t.U;x.setTransform(s,0,0,s,px/2,px/2);twBein=function(...a){const j=n++;if(!bein.includes(j))b0.apply(null,a);else{x.save();x.beginPath();const h=a[1],k=a[2];x.arc(h[0],h[1],Math.hypot(k[0]-h[0],k[1]-h[1])*.5,0,7);x.clip();b0.apply(null,a);x.restore();}};twMal(x,t,'ruhe',0);twBein=b0;return c;};
function blattSkizze(x,W,H){let g=x.createLinearGradient(0,0,0,H);x.fillStyle=mus(x,W3.gangwand,.45);x.fillRect(0,0,W,H);x.fillStyle='rgba(34,14,6,.62)';x.fillRect(0,0,W,H);
 const T=(t,a,b,s=13,c='#fff3d2',al='center')=>{x.font='900 '+s+'px '+getComputedStyle(document.body).fontFamily;x.textAlign=al;x.lineWidth=3.5;x.lineJoin='round';x.strokeStyle='#1e0c06';x.strokeText(t,a,b);x.fillStyle=c;x.fillText(t,a,b);};
 const im=(i,a,b,w,o={})=>{i=typeof i==='string'?W3[i]:i;const h=w*i.height/i.width;x.save();x.translate(a,b);x.rotate(o.r||0);if(o.um)x.scale(-1,1);x.globalAlpha=o.al||1;x.drawImage(i,-w/2,-h/2,w,h);x.restore();};
 const holz=(a,b,r)=>{x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=8;x.shadowOffsetY=3;let g=x.createLinearGradient(0,b-r,0,b+r);g.addColorStop(0,'#8a6a5a');g.addColorStop(1,'#2a130b');x.fillStyle=g;x.beginPath();x.arc(a,b,r,0,7);x.fill();x.restore();g=x.createRadialGradient(a,b-r*.4,2,a,b,r);g.addColorStop(0,'#a06c40');g.addColorStop(1,'#532f18');x.fillStyle=g;x.beginPath();x.arc(a,b,r-4,0,7);x.fill();};
 T('Symbole aus unseren Ameisen',20,24,15,'#ffd66a','left');
 // tote Ameise
 const grau=i=>{const [c,y]=L2(i.width,i.height);y.drawImage(i,0,0);y.globalCompositeOperation='color';y.fillStyle='#8a8078';y.fillRect(0,0,c.width,c.height);y.globalCompositeOperation='multiply';y.fillStyle='#b8aca0';y.fillRect(0,0,c.width,c.height);y.globalCompositeOperation='destination-in';y.drawImage(i,0,0);return c;};
 const R0=34;holz(66,84,R0);{const k=W3.kopft;x.save();x.beginPath();x.arc(66,84,R0-4,0,7);x.clip();im(k,66,86,62);x.restore();x.lineCap='round';const [a,b]=[62,82];for(const [f,w] of[['#1a0a06',5],['#ffe9d0',2.4]]){x.strokeStyle=f;x.lineWidth=w;x.beginPath();x.moveTo(a-5,b-5);x.lineTo(a+5,b+5);x.moveTo(a+5,b-5);x.lineTo(a-5,b+5);x.stroke();}}T('Tote',66,136);
 const vs=(a,b,r)=>{holz(a,b,r);x.save();x.beginPath();x.arc(a,b,r-4,0,7);x.clip();im('kopf',a-r*.46,b-r*.08,r*1.2);im('kopfb',a+r*.46,b-r*.08,r*1.2,{um:1});x.restore();T('VS',a,b+r*.72,r*.62,'#ffc83a');};vs(170,84,40);T('Duell',170,140);
 holz(268,84,R0);x.save();x.beginPath();x.arc(268,84,R0-4,0,7);x.clip();im('kopf',268,86,62);x.restore();T('Angriff',268,136);
 holz(358,84,R0);im('ganz',356,86,66);T('Volk',358,136);
 holz(448,84,R0);im(koenBild('fertile',4,500,'',2),447,84,68);T('Königin',448,136);
 holz(538,84,R0);im('futter',538,86,50);T('Futter',538,136);
 holz(628,84,R0);im('wiege1',628,86,54);T('Brut',628,136);
 holz(718,84,R0);im('ganz',710,88,54);im('kl1',738,88,15);T('Sammeln',718,136);
 T('Verletzungen sieht man',20,170,15,'#ffd66a','left');
 const V=[['gesund',[],0],['Fühler ab',[],1],['Bein ab',[2],1],['schwer verletzt',[1,2,5],2]];V.forEach(([t,b,f],i)=>{const c=verletzt('rufa',3,b,f,420);const y=c.getContext('2d');y.setTransform(1,0,0,1,0,0);if(f){y.globalCompositeOperation='destination-out';y.beginPath();y.rect(332,60,88,118);if(f>1)y.rect(332,242,88,118);y.fill();y.globalCompositeOperation='source-atop';for(let k=0;k<f*4;k++){const R=mulberry32(k*7+f),a=120+R()*170,b2=186+R()*48;y.strokeStyle='#1c0604';y.lineWidth=5;y.beginPath();y.moveTo(a,b2);y.lineTo(a+12+R()*12,b2+10);y.lineTo(a+20+R()*18,b2+2);y.stroke();y.strokeStyle='#ff9a6a';y.lineWidth=1.6;y.stroke();}y.globalCompositeOperation='source-over';}im(c,112+i*206,246,190);T(t,112+i*206,322,13);});
 T('Baustufen eines Reviers: Arbeiterinnen bringen Futter aus dem Lager und bauen gemeinsam',20,352,15,'#ffd66a','left');
 x.save();x.translate(-560,88);x.scale(1.5,1.5);for(let s=0;s<4;s++){const a=462+s*98,b=218;x.save();x.beginPath();x.roundRect(a-42,b-34,84,66,14);x.clip();x.fillStyle=mus(x,W3.gangwand,.36,s*50);x.fillRect(a-42,b-34,84,66);x.fillStyle='rgba(40,16,6,.4)';x.fillRect(a-42,b-34,84,66);const R=mulberry32(5);const n=[0,60,150,260][s];for(let i=0;i<n;i++){const p=a-40+R()*80,o=b+30-R()*[0,22,44,64][s],q=(R()-.5)*1.4;x.strokeStyle=['#7a4a22','#a8743a','#5a3416','#c08c4c'][i%4];x.lineWidth=1.6;x.beginPath();x.moveTo(p,o);x.lineTo(p+C6(q)*14,o+S6(q)*14);x.stroke();}x.drawImage(W3.kante,s*120,60,340,80,a-42,b+16,84,22);x.restore();if(s<3)twZeig('lasius',1,s?'grab':'lauf',.3,a-14,b+12,.1,34,x),im('kl'+s,a+5,b+13,13);if(s==1||s==2)twZeig('lasius',1,'grab',.7,a+24,b+10,3.1,34,x);if(s==3){const c=tierBild('rufa',2,300);im(c,a+4,b+8,64);}T(['Futter bringen','Wand wächst','fast fertig','fertig'][s],a,263,7.5);}x.restore();
}

// Skizzen der vier übrigen Spielmodi: Urei, Kronenjagd, Eroberung, Lange Nacht. Gleiche Wiese, Tiere und Hügel wie im Spiel, Dinge mit KW.zeug gezeichnet
window.modiBilder=async()=>{
const Z=KW.zeug,{klump,scholle,blatt,glied,kor,PP,sch,glanz,mix}=Z,{sin,cos,PI}=Math,TAU=PI*2,S=2.2,W0=844,H0=390,HE='#fff3d6',T0='#170a08';
await document.fonts.load('900 30px Grandstander').catch(()=>{});await document.fonts.load('700 20px Grandstander').catch(()=>{});
newGame({mode:'story',level:8,species:'lasius',queen:'fertile',deck:['lasius','flavus','rufa','oeco'],seed:4242});setSpeed(0);biom();
const pl=G.colonies[0],Q1=pl.qKey,Q2='warrior';Object.assign(G,{W:W0,H:H0,biome:'meadow',seasons:false,rocks:[]});
const ICH='rufa',ER='lasius';
for(const sp of[ICH,ER])for(const a of['lauf','biss','ruhe','grab','tot'])if(RIG[a])twSatz(sp,1,a);for(const k of['earwig','locust','wasp','stag'])for(const a of['lauf','flug'])if(RIG[a])twSatz(FEINDTIER[k],2,a);for(let i=0;i<900&&TW.jobs.length;i++)twTick(60);
const T=(x,t,a,b,g,c=HE,al='center',w=900,r=0)=>{x.save();x.translate(a,b);x.rotate(r);x.font=w+' '+g+'px Grandstander';x.textAlign=al;x.lineJoin='round';x.lineWidth=g*.27;x.strokeStyle=T0;x.strokeText(t,.5,g*.05);x.fillStyle=c;x.fillText(t,0,0);x.restore();};
const pinsel=(x,a,b,l,d,c)=>{x.fillStyle=c;const A=[],B=[];for(let i=0;i<=40;i++){const u=i/40,w=d/2*(.2+.8*sin(Math.min(1,u*1.04)*PI)**.5)*(1+.1*sin(i*2.3)),y=b+sin(i*.8)*d*.05;A.push([a-l/2+l*u,y-w]);B.unshift([a-l/2+l*u,y+w]);}x.beginPath();[...A,...B].forEach(([p,q],i)=>i?x.lineTo(p,q):x.moveTo(p,q));x.fill();};
const schein=(x,a,b,r,c,k)=>{x.save();x.globalCompositeOperation='lighter';x.globalAlpha=k;const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,c);g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r);x.restore();};
const neu=(b,sites,rocks=[])=>{G.biome=b;G.sites=sites;G.rocks=rocks;G.opts.seed=b==='frost'?12:55;return wieseScharf(S);};
const tier=(x,sp,a,b,an,akt='lauf',ph=.3,w=44)=>{x.fillStyle='rgba(20,10,0,.3)';x.beginPath();x.ellipse(a+3,b+w*.12,w*.32,w*.13,an,0,7);x.fill();twZeig(sp,1,akt,ph,a,b,an,w,x);};
const feind=(x,k,a,b,an,L,akt='lauf',up=0,ph=.3)=>{x.fillStyle='rgba(20,10,0,.3)';x.beginPath();x.ellipse(a+3+up*.6,b+L*.12+up,L*.5,L*.2,an,0,7);x.fill();twFeind(k,1,akt,ph,a,b-up,an,L,x);};
const hug=(x,q,a,b,w=170)=>x.drawImage(hugOben(q),a-w/2,b-w/2,w,w);
const malen=(bg,f)=>{const [c,x]=mkCv(Math.round(W0*S),Math.round(H0*S));x.drawImage(bg,0,0);x.setTransform(S,0,0,S,0,0);x.imageSmoothingQuality='high';x.lineJoin=x.lineCap='round';f(x);return c.toDataURL('image/jpeg',.92);};
const sortiert=L=>L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());
const kopf=(x,t,s)=>{pinsel(x,W0/2,366,Math.max(330,s.length*9.4+40),50,T0);T(x,t,W0/2,362,25,'#ffd06a');T(x,s,W0/2,382,15,HE,'center',700);};
const O={};
// ---------- 1 Urei
const seil=(x,a,b,c,d)=>{const m=[(a+c)/2,(b+d)/2+4];for(const [w,f] of[[5.4,T0],[2.8,'#e9d3a0']]){x.strokeStyle=f;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(...m,c,d);x.stroke();}};
const urei=(x,a,b,g,riss=0)=>{x.save();x.translate(a,b);x.scale(g,g);sch(x,8,46,62,20,.45);const P=PP('M-54 6C-54 -40 -26 -74 2 -74C32 -74 56 -36 55 6C54 40 30 54 0 54C-32 54 -54 38 -54 6Z');
 kor(x,P,'#e9b45a',[-55,-74,110,128],{lw:7,ol:T0,z:.7,tex:y=>{const g=y.createRadialGradient(4,-6,4,4,-6,60);g.addColorStop(0,'rgba(255,246,190,.95)');g.addColorStop(.6,'rgba(255,196,84,.4)');g.addColorStop(1,'rgba(150,60,10,.25)');y.fillStyle=g;y.fillRect(-60,-80,120,140);
  y.fillStyle='rgba(110,36,12,.62)';y.strokeStyle='rgba(110,36,12,.62)';y.lineCap='round';y.beginPath();y.ellipse(-10,20,19,15,-.3,0,7);y.fill();y.beginPath();y.ellipse(9,-4,11,10,0,0,7);y.fill();y.beginPath();y.ellipse(14,-28,13,12,.2,0,7);y.fill();y.lineWidth=4;for(const d of['M12 -4Q34 0 28 22','M8 4Q24 20 10 34','M4 -8Q-18 -16 -26 0','M20 -38Q34 -52 24 -60','M10 -38Q-6 -54 -16 -44'])y.stroke(PP(d));
  y.strokeStyle='rgba(120,54,16,.45)';y.lineWidth=2.4;for(const d of['M-54 -4Q-30 -14 -34 -40','M-46 30Q-20 26 -26 52','M52 -14Q34 -20 36 -48','M54 20Q38 24 40 44'])y.stroke(PP(d));}});glanz(x,-20,-44,15,8,-.7,.75);
 x.strokeStyle=T0;x.lineWidth=3;x.stroke(PP('M34 -54L26 -42L34 -34L28 -24'));x.restore();};
{const bg=neu('meadow',[{x:96,y:170},{x:748,y:176},{x:402,y:205}]);O.a_urei=malen(bg,x=>{hug(x,Q1,96,168);hug(x,Q2,748,170);
 // Schleifspur vom Fundort
 x.save();x.globalAlpha=.5;for(let i=0;i<34;i++){const u=i/33;scholle(x,398+u*120,232+sin(i*1.7)*13,3+((i*7)%5),'#7a4a26',mulberry32(i+3));}x.restore();schein(x,385,195,120,'#ffce5a',.5);
 const L=[],E=[385,200],ich=[[262,150,.0],[232,190,0],[262,228,0],[300,262,-.35],[204,232,0]],er=[[512,150,PI],[544,196,PI],[508,236,PI]];
 ich.forEach(([a,b],i)=>{seil(x,a+14,b,E[0]-34,E[1]-16+i*9);L.push([b,()=>tier(x,ICH,a,b,PI+(i-2)*.08,'grab',i*.21)]);});er.forEach(([a,b],i)=>{seil(x,a-14,b,E[0]+36,E[1]-14+i*13);L.push([b,()=>tier(x,ER,a,b,(i-1)*.1,'grab',i*.3)]);});
 L.push([E[1]+30,()=>urei(x,...E,.92)]);for(const [s,a,b,an,k] of[[ICH,462,292,-.5,'biss'],[ER,498,282,2.7,'biss'],[ICH,170,280,-.2,'lauf'],[ER,606,230,3.0,'lauf'],[ER,622,268,3.1,'lauf'],[ICH,330,120,.7,'lauf']])L.push([b,()=>tier(x,s,a,b,an,k,.45)]);sortiert(L);
 // Anzeige: Weg des Eis zwischen beiden Hügeln
 pinsel(x,422,26,430,30,T0);for(let i=0;i<=20;i++){x.fillStyle=i<9?'#f07a3a':i>11?'#9c8a80':'#ffd06a';x.beginPath();x.arc(242+i*18,26+sin(i)*1.2,3.6,0,7);x.fill();}urei(x,370,27,.24);
 // rundes Bild: was am Ende schlüpft
 x.save();x.translate(748,276);x.fillStyle=T0;x.beginPath();x.ellipse(0,0,62,57,.05,0,7);x.fill();x.beginPath();x.ellipse(0,0,57,52,.05,0,7);x.clip();x.fillStyle='#7a4a26';x.fillRect(-70,-70,140,140);schein(x,0,0,70,'#ffb040',.8);for(const [a,b,r] of[[-34,30,15],[30,34,17],[-4,42,12]])scholle(x,a,b,r,'#e9b45a',mulberry32(r));twZeig(ICH,1,'biss',.5,0,-4,-.5,118,x);x.restore();
 kopf(x,'Urei','Zieht es heim und brütet es aus. Es schlüpft eine Riesin.');});}
// ---------- 2 Kronenjagd
const krone=(x,a,b,g)=>{x.save();x.translate(a,b);x.scale(g,g);const P=PP('M-40 20C-46 0 -50 -22 -54 -40C-40 -30 -32 -18 -26 -8C-24 -30 -16 -50 -4 -66C6 -48 14 -30 18 -10C26 -20 36 -34 52 -44C48 -22 44 0 40 20C20 32 -20 32 -40 20Z');kor(x,P,'#f0a62c',[-54,-66,108,94],{lw:7,ol:T0,z:.8,tex:y=>{y.fillStyle='rgba(255,240,170,.5)';y.fill(PP('M-46 -26L-30 14L-22 14C-24 -20 -14 -44 -4 -60C-8 -30 -8 0 -4 20L6 20C4 0 4 -30 0 -56Z'));y.strokeStyle='rgba(130,50,8,.7)';y.lineWidth=4;y.stroke(PP('M-42 8C-20 18 20 18 42 8'));}});for(const [u,v,r] of[[-24,14,6],[0,18,8],[24,14,6]])klump(x,u,v,r,'#c22a2a',mulberry32(3),{lw:3,un:.04,gl:.8});x.restore();};
{const bg=neu('meadow',[{x:92,y:236},{x:752,y:110},{x:420,y:200}]);O.b_krone=malen(bg,x=>{hug(x,Q1,92,232);hug(x,Q2,752,106);const L=[];
 schein(x,300,206,105,'#ffc23a',.55);x.strokeStyle='rgba(255,208,90,.75)';x.lineWidth=2.6;x.setLineDash([2,9]);x.beginPath();x.moveTo(320,206);x.bezierCurveTo(400,180,460,220,560,206);x.stroke();x.setLineDash([]);
 L.push([206,()=>{tier(x,ICH,298,208,PI,'lauf',.2,54);krone(x,276,190,.42);}]);[[236,176],[232,236],[330,246],[338,168]].forEach(([a,b],i)=>L.push([b,()=>tier(x,ICH,a,b,PI+(i-1)*.08,'lauf',i*.23)]));
 // wilde Insekten folgen der Krone
 for(const [k,a,b,an,l,akt,up] of[['earwig',392,186,PI,48,'lauf',0],['locust',400,252,PI-.1,48,'lauf',0],['earwig',446,216,PI+.1,46,'lauf',0],['wasp',420,132,PI+.1,42,'flug',22],['stag',534,212,PI,78,'lauf',0]])L.push([b+up*20,()=>feind(x,k,a,b,an,l,akt,up,a/97%1)]);
 [[640,190,2.8],[672,226,3.0],[622,250,3.3],[700,178,2.7]].forEach(([a,b,an],i)=>L.push([b,()=>tier(x,ER,a,b,an,'lauf',i*.3)]));sortiert(L);
 const zeit=(a,t,c,v,al)=>{pinsel(x,a,28,236,40,T0);T(x,t,a+(al?46:-46),35,22,c);for(let i=0;i<9;i++){x.fillStyle=i<v?c:'rgba(255,243,214,.22)';x.beginPath();x.ellipse(a+(al?-92:4)+i*10,28,3.6,6.4,.2,0,7);x.fill();}};zeit(272,'1:42','#ff9a4a',5,0);zeit(572,'0:55','#d8cfc6',3,1);krone(x,422,36,.5);
 kopf(x,'Kronenjagd','Wer die Krone trägt, dem gehorchen alle wilden Insekten. Haltet sie drei Minuten.');});}
// ---------- 3 Eroberung
{const M=[422,176],WU=[[150,96,'i'],[176,292,'i'],[422,318,'f'],[688,284,'e'],[694,92,'n']];const bg=neu('jungle',WU.map(([a,b])=>({x:a,y:b})).concat([{x:422,y:170}]));O.c_wurzel=malen(bg,x=>{const R=mulberry32(5),L=[];
 const ring=(a,b,c,v)=>{x.save();x.lineWidth=9;x.strokeStyle='rgba(23,10,8,.75)';x.beginPath();x.ellipse(a,b+4,50,33,0,0,7);x.stroke();if(v){x.lineWidth=5;x.strokeStyle=c;x.beginPath();x.ellipse(a,b+4,50,33,0,-PI/2,-PI/2+TAU*v);x.stroke();}x.restore();};
 WU.forEach(([a,b,w])=>ring(a,b,{i:'#ff8a3a',f:'#ff8a3a',e:'#b9aeb8',n:0}[w],{i:1,f:.6,e:1,n:0}[w]));
 // Wurzeln laufen vom Stamm zu den fünf Plätzen
 for(const [i,[a,b]] of WU.entries()){const dx=a-M[0],dy=b-M[1],n=6;let p=[M[0]+dx*.10,M[1]+22+dy*.12],G0=[];for(let j=1;j<=n;j++){const u=j/n,q=[M[0]+dx*(.10+.90*u),M[1]+22+(dy-22)*(.12+.88*u)+sin(u*5+i*2)*13];G0.push([...p,26*(1-(j-1)/n)**.8+5,...q,26*(1-j/n)**.8+4]);p=q;}for(const [u,v,r,d,e,s] of G0){sch(x,(u+d)/2+4,(v+e)/2+r*.7,Math.hypot(d-u,e-v)*.6,r*.7,.25,Math.atan2(e-v,d-u));}glied(x,G0,'#8a5a32',3.4);for(let j=0;j<5;j++){const [u,v,r]=G0[j];if(j%2===i%2)klump(x,u,v-r*.55,r*.42,'#6fa83a',R,{lw:2.6,un:.2,q:.6,gl:.2});}}
 // Stamm von schräg oben, Krone oben aus dem Bild
 sch(x,M[0]+16,M[1]+34,100,34,.4);kor(x,PP(`M352 -12C360 60 352 120 322 186C340 214 384 220 424 220C466 220 506 212 522 184C492 124 484 60 494 -12Z`),'#8a5a32',[322,-12,200,232],{lw:6,ol:T0,tex:y=>{y.strokeStyle='rgba(40,14,4,.55)';y.lineWidth=5;for(const d of['M382 -10Q388 90 360 196','M412 -10Q404 100 410 214','M442 -10Q452 100 452 214','M470 -10Q466 90 492 190'])y.stroke(PP(d));y.strokeStyle='rgba(255,206,140,.3)';y.lineWidth=3;for(const d of['M396 -10Q398 90 380 204','M456 -10Q464 90 470 206'])y.stroke(PP(d));}});
 for(const [a,b,r] of[[350,10,40],[400,-6,46],[450,-4,46],[500,12,40],[316,-8,34],[534,-10,34]])klump(x,a,b,r,'#5f9f34',R,{lw:4,un:.12,q:.72,gl:.25});klump(x,424,112,13,'#ffb52e',R,{lw:3.6,un:.05,q:1.25,gl:.8});schein(x,424,112,58,'#ffc23a',.7);
 const fahne=(a,b,c)=>{x.strokeStyle=T0;x.lineWidth=5;x.beginPath();x.moveTo(a,b);x.lineTo(a+2,b-42);x.stroke();x.strokeStyle='#c99a5a';x.lineWidth=2.4;x.stroke();blatt(x,a+2,b-36,34,11,-.12,c,{lw:3});};
 WU.forEach(([a,b,w])=>{if(w!=='n')L.push([b+2,()=>fahne(a+30,b-2,{i:'#ff8a3a',f:'#ff8a3a',e:'#a79cb0'}[w])]);});
 for(const [s,a,b,an,k] of[[ICH,132,104,.4,'ruhe'],[ICH,176,114,2.4,'ruhe'],[ICH,158,300,.2,'ruhe'],[ICH,204,308,-.5,'ruhe'],[ICH,392,322,.1,'biss'],[ER,434,326,3.2,'biss'],[ICH,418,346,-.3,'lauf'],[ER,668,292,2.8,'ruhe'],[ER,706,304,.5,'ruhe'],[ER,690,262,1.6,'ruhe'],[ICH,592,112,.0,'lauf'],[ICH,566,136,-.1,'lauf'],[ER,740,170,-2.0,'lauf']])L.push([b,()=>tier(x,s,a,b,an,k,.45,42)]);sortiert(L);
 pinsel(x,130,28,230,40,T0);T(x,'Du',44,35,21,'#ff9a4a','left');pinsel(x,714,28,230,40,T0);T(x,'Gegner',800,35,21,'#d8cfc6','right');for(let i=0;i<3;i++){blatt(x,96+i*36,32,28,10,-.4,i<2?'#ff8a3a':'#5a463c',{lw:2.6});blatt(x,634+i*28,32,24,9,-.4,i<1?'#a79cb0':'#5a463c',{lw:2.6});}
 kopf(x,'Eroberung','Haltet die meisten der fünf Wurzeln am letzten gesunden Baum.');});}
// ---------- 4 Lange Nacht
{const GS=[[250,196,1],[424,250,1],[566,150,.8],[120,90,.25]];const bg=neu('frost',GS.map(([a,b])=>({x:a,y:b})));O.d_nacht=malen(bg,x=>{const L=[],R=mulberry32(8);
 for(const [k,a,b,an] of[[ICH,206,204,.1],[ICH,226,166,.9],[ICH,280,232,-2.4],[ICH,290,176,2.6],[ICH,250,246,-1.5],[ICH,404,206,1.3],[ICH,376,262,.1],[ER,470,244,3.0],[ER,540,190,-1.0],[ER,606,146,3.1],[ER,574,108,1.6],[ER,528,140,.2]])L.push([b,()=>tier(x,k,a,b,an,a===470||a===376?'biss':'ruhe',.45)]);L.push([92,()=>tier(x,ER,692,84,2.9,'lauf',.3)]);L.push([300,()=>tier(x,ICH,122,312,-.7,'tot',1)]);L.push([301,()=>tier(x,ER,716,296,3.6,'tot',1)]);
 for(const [a,b,k] of GS)L.push([b+14,()=>{sch(x,a+4,b+16,34,13,.5);for(const [u,v,r] of[[-22,12,9],[22,12,9],[-10,18,8],[12,19,8]])klump(x,a+u,b+v,r,'#6a5a5c',R,{lw:2.6,un:.12});kor(x,PP(`M${a-20} ${b+10}C${a-26} ${b-8} ${a-12} ${b-30} ${a+4} ${b-32}C${a+20} ${b-26} ${a+26} ${b-4} ${a+18} ${b+10}C${a+6} ${b+18} ${a-10} ${b+18} ${a-20} ${b+10}Z`),k>.5?'#d8481e':'#6a3a34',[a-24,b-32,48,46],{lw:3.6,ol:T0,tex:y=>{y.strokeStyle=k>.5?'#ffd25a':'#a04a2a';y.lineWidth=2.6+k*1.6;for(const d of[`M${a-16} ${b+8}L${a-6} ${b-8}L${a-10} ${b-22}`,`M${a-6} ${b-8}L${a+8} ${b-4}L${a+18} ${b-14}`,`M${a+8} ${b-4}L${a+6} ${b+14}`])y.stroke(PP(d));}});}]);
 sortiert(L);
 // Nacht: dunkel, nur an den Glutsteinen Licht
 const [n,y]=mkCv(W0,H0);y.fillStyle='rgba(8,14,44,.84)';y.fillRect(0,0,W0,H0);y.globalCompositeOperation='destination-out';for(const [a,b,k] of GS){const r=128*Math.sqrt(k),g=y.createRadialGradient(a,b,r*.2,a,b,r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.55,'rgba(0,0,0,.8)');g.addColorStop(1,'rgba(0,0,0,0)');y.fillStyle=g;y.fillRect(a-r,b-r,2*r,2*r);}x.drawImage(n,0,0,W0,H0);for(const [a,b,k] of GS){x.save();x.globalCompositeOperation='multiply';const r=135*Math.sqrt(k),g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'rgba(255,176,96,.95)');g.addColorStop(.6,'rgba(226,120,80,.8)');g.addColorStop(1,'rgba(120,90,150,0)');x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r);x.restore();schein(x,a,b,64*Math.sqrt(k),'#ff9a3a',.42*k);}
 // der Frost kriecht von außen herein
 const g=mulberry32(4);x.lineCap='round';for(let i=0;i<120;i++){const t=i/120*TAU,ex=W0/2+cos(t)*(W0*.52),ey=H0/2+sin(t)*(H0*.56),l=14+g()*g()*92,w=t+PI+(g()-.5)*1.1;x.strokeStyle=g()<.5?'rgba(222,240,255,.85)':'rgba(150,196,240,.75)';x.lineWidth=2+g()*2.6;x.beginPath();x.moveTo(ex-cos(w)*60,ey-sin(w)*60);const X=ex+cos(w)*l,Y=ey+sin(w)*l;x.lineTo(X,Y);x.stroke();for(const s of[-1,1])for(const u of[.45,.7]){const p=ex+cos(w)*l*u,q=ey+sin(w)*l*u;x.lineWidth=1.6;x.beginPath();x.moveTo(p,q);x.lineTo(p+cos(w+s*.8)*l*.24,q+sin(w+s*.8)*l*.24);x.stroke();}}
 for(let i=0;i<110;i++){x.fillStyle=`rgba(255,255,255,${.3+g()*.6})`;x.beginPath();x.arc(g()*W0,g()*H0,.8+g()*1.8,0,7);x.fill();}
 pinsel(x,130,28,210,40,T0);T(x,'Du 31',130,35,22,'#ff9a4a');pinsel(x,714,28,210,40,T0);T(x,'Gegner 27',714,35,22,'#d8cfc6');
 kopf(x,'Lange Nacht','Nur Glutsteine geben Wärme. Der Frost rückt näher, das letzte Volk gewinnt.');});}
return O;};

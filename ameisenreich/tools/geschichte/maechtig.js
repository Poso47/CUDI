// Die drei Urköniginnen von vorn, spiegelgleich: MACHT[k] zeichnet in (0,0) = Brust, Boden bei y = 380
(()=>{const {OL,mix,lt,dk,PP,gl,chitin,glanz,licht}=KW,TAU=6.2832;
const M=f=>x=>{f(x);x.save();x.scale(-1,1);f(x);x.restore();};
const L=(x,d,c,w)=>{x.lineCap=x.lineJoin='round';x.strokeStyle=c;x.lineWidth=w;x.stroke(typeof d==='string'?PP(d):d);};
const ell=(a,b,r,s,t=0)=>{const p=new Path2D();p.ellipse(a,b,r,s,t,0,TAU);return p;};
const fl=(x,P,f,w=4)=>{P=typeof P==='string'?PP(P):P;x.fillStyle=f;x.fill(P);if(w){x.strokeStyle=OL;x.lineWidth=w;x.lineJoin='round';x.stroke(P);}};
const wabe=(a,b,r)=>{const p=new Path2D();for(let i=0;i<6;i++){const t=i*1.0472+.5236;p[i?'lineTo':'moveTo'](a+Math.cos(t)*r,b+Math.sin(t)*r);}p.closePath();return p;};
const waben=(a,b,w,h,r,f)=>{const dx=r*1.732,dy=r*1.5;let k=0;for(let v=b;v<b+h;v+=dy,k++)for(let u=a+(k%2)*dx/2;u<a+w;u+=dx)f(u,v,wabe(u,v,r*.94));};
const metall=(x,y0,y1,c)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,lt(c,.75));g.addColorStop(.35,c);g.addColorStop(.55,lt(c,.35));g.addColorStop(1,dk(c,.42));return g;};
// Glied: Punkte [x,y,halbe Dicke], Licht auf der Oberkante, Gelenke in Metall
const glied=(x,p,c,met,o={})=>{p=p.map(([a,b,q])=>[a,b,q*(o.dorn?1.34:1)]);const hull=(a,b,z)=>{const t=Math.atan2(b[1]-a[1],b[0]-a[0]),q=new Path2D();q.arc(a[0],a[1],a[2]+z,t+1.571,t+4.712);q.arc(b[0],b[1],b[2]+z,t-1.571,t+1.571);q.closePath();return q;};
 for(let i=0;i<p.length-1;i++)fl(x,hull(p[i],p[i+1],4.5),OL,0);
 for(let i=p.length-2;i>=0;i--){const a=p[i],b=p[i+1],t=Math.atan2(b[1]-a[1],b[0]-a[0]),r=Math.max(a[2],b[2]),n=[Math.sin(t),-Math.cos(t)],s=n[1]<0?1:-1,g=x.createLinearGradient(a[0]+n[0]*r*s,a[1]+n[1]*r*s,a[0]-n[0]*r*s,a[1]-n[1]*r*s);g.addColorStop(0,lt(c,.6));g.addColorStop(.3,c);g.addColorStop(1,dk(c,.35));fl(x,hull(a,b,0),g,0);}
 for(let i=1;i<p.length-1;i++){const [a,b,r]=p[i];fl(x,ell(a,b,r*1.22,r*1.22),metall(x,b-r,b+r,met),3.4);if(o.dorn){const d=o.dorn;fl(x,`M${a-r*.8} ${b-r*.6}L${a+r*.5} ${b-r*d}L${a+r*.9} ${b-r*.2}Z`,metall(x,b-r*d,b,met),3.2);}}};
const klinge=(x,a,b,dx,dy,w,met)=>fl(x,`M${a-w} ${b}L${a+dx} ${b+dy}L${a+w} ${b-4}Q${a} ${b-14} ${a-w} ${b}Z`,metall(x,b-10,b+dy,met),3.4);
const stein=(x,a,b,r,c)=>{gl(x,a,b,r*3.4,c,.75);fl(x,`M${a} ${b-r*1.3}L${a+r} ${b}L${a} ${b+r*1.3}L${a-r} ${b}Z`,c,3.2);fl(x,`M${a} ${b-r*1.3}L${a-r} ${b}L${a} ${b-r*.1}Z`,'rgba(255,255,255,.65)',0);};
const adern=(x,d,c,w=5)=>{x.save();x.globalCompositeOperation='lighter';L(x,d,c+'40',w*4);L(x,d,c+'90',w*1.8);x.restore();L(x,d,'#fff2c8',w*.55);};
const augeB=(x,a,b,t,w,h,c,k=.75)=>{gl(x,a,b,w*2.6,c,k);x.save();x.translate(a,b);x.rotate(t);const P=PP(`M${-w} ${h*.1}Q${-w*.2} ${-h*1.15} ${w} ${-h*.5}Q${w*.7} ${h*1.1} ${-w*.1} ${h}Q${-w*.8} ${h*.8} ${-w} ${h*.1}Z`),g=x.createLinearGradient(0,-h,0,h);g.addColorStop(0,dk(c,.6));g.addColorStop(.45,c);g.addColorStop(1,'#fffbe0');fl(x,P,g,5);fl(x,ell(-w*.32,-h*.18,w*.15,h*.16),'rgba(255,255,255,.95)',0);x.restore();};

const MACHT={
 // Ameise: Heerführerin aus Obsidian und Glut
 ameise:x=>{const c='#8e1f1a',s='#3a1016',G='#f0b030',F='#ff7a1e';licht('#ffc89a');gl(x,0,-40,430,'#ff5a14',.5);
  chitin(x,ell(0,-20,232,226),s,[-232,-246,464,452],y=>{for(let i=0;i<6;i++){const r=226-i*38;y.fillStyle=i%2?'#5a1618':'#2c0c12';y.fill(ell(0,-6+i*10,r,r*.96));}},6);for(let i=0;i<4;i++){const r=206-i*34;adern(x,`M${-r} ${-6+i*8}C${-r} ${-r*1.26} ${r} ${-r*1.26} ${r} ${-6+i*8}`,F,4);}
  M(y=>{for(const [a,b,t,l] of[[70,-168,.35,150],[122,-138,.72,170],[158,-86,1.08,164]]){y.save();y.translate(a,b);y.rotate(t);fl(y,`M-20 10L-7 ${-l*.6}L4 ${-l}L12 ${-l*.55}L20 10Z`,metall(y,-l,10,s),4.4);L(y,`M0 0L3 ${-l*.82}`,F,3);y.restore();}})(x);
  M(y=>{glied(y,[[70,30,21],[262,-128,19],[352,40,14],[408,366,6]],s,G,{dorn:2.9});glied(y,[[66,74,21],[222,-18,19],[276,130,14],[300,374,6]],c,G,{dorn:2.7});klinge(y,408,360,12,24,9,G);klinge(y,300,368,8,18,9,G);})(x);
  // Rock aus Platten
  M(y=>{for(const [a,b,l,q] of[[92,150,136,.42],[56,160,164,.2]]){y.save();y.translate(a,b);y.rotate(-q);chitin(y,PP(`M-34 -20L34 -20L30 ${l*.62}L0 ${l}L-30 ${l*.62}Z`),c,[-34,-20,68,l+20],null,4.6);L(y,`M-25 -8L-22 ${l*.58}L0 ${l-13}L22 ${l*.58}L25 -8`,G,4);y.restore();}})(x);
  chitin(x,PP('M-42 140L42 140L36 262L0 330L-36 262Z'),c,[-42,140,84,190],null,5);L(x,'M-31 150L-27 257L0 311L27 257L31 150',G,5);stein(x,0,214,15,'#ff8a1e');
  chitin(x,PP('M0 -66C62 -66 118 -40 122 10C122 70 92 130 58 166L0 184L-58 166C-92 130 -122 70 -122 10C-118 -40 -62 -66 0 -66Z'),c,[-122,-66,244,250],y=>{L(y,'M0 -60L0 184','rgba(20,4,8,.6)',4);for(const q of[44,84,122])L(y,`M-120 ${q-34}Q0 ${q+34} 120 ${q-34}`,'rgba(20,4,8,.6)',4);},5.4);
  M(y=>L(y,'M12 -48C50 -46 92 -30 104 8C104 52 78 104 48 144',G,6))(x);M(y=>adern(y,'M30 26L62 44L54 78L82 96',F,3.6))(x);stein(x,0,20,24,'#ffa02e');
  // Schultern mit Hörnern
  M(y=>{chitin(y,PP('M62 -48C92 -104 172 -112 206 -62C214 -26 196 14 164 26C124 28 78 4 62 -48Z'),s,[62,-108,150,136],z=>adern(z,'M88 -46C120 -70 160 -72 184 -44',F,3),5);L(y,'M72 -44C100 -92 164 -98 194 -60C200 -30 186 0 162 13',G,6);for(const [a,b,l,t] of[[118,-88,64,.2],[160,-84,82,.55],[194,-56,70,.95]]){y.save();y.translate(a,b);y.rotate(t);fl(y,`M-13 8Q-6 ${-l*.6} 6 ${-l}Q9 ${-l*.4} 14 8Z`,metall(y,-l,8,G),4);y.restore();}})(x);
  // vordere Arme
  M(y=>{glied(y,[[150,2,22],[222,122,20],[150,220,12]],c,G,{dorn:2.2});klinge(y,150,216,-46,66,13,G);klinge(y,154,216,-6,74,11,G);})(x);
  // Fühler, Kopf
  M(y=>{glied(y,[[34,-262,8],[104,-392,8],[214,-430,5],[290,-386,3]],s,G);gl(y,290,-386,40,F,.9);})(x);
  chitin(x,PP('M0 -300C44 -306 92 -290 112 -244C126 -206 118 -160 90 -124C66 -96 34 -84 0 -84C-34 -84 -66 -96 -90 -124C-118 -160 -126 -206 -112 -244C-92 -290 -44 -306 0 -300Z'),c,[-122,-306,244,222],y=>{y.fillStyle='rgba(30,6,10,.55)';y.fill(PP('M0 -210L46 -178L58 -84L-58 -84L-46 -178Z'));},6);
  M(y=>{L(y,'M0 -214L48 -180L62 -108',G,5.5);L(y,'M106 -232C88 -262 60 -262 22 -232',s,17);L(y,'M103 -236C86 -262 62 -262 26 -236',G,4);})(x);M(y=>augeB(y,66,-202,-.26,31,20,'#ffb01e'))(x);M(y=>glanz(y,58,-282,34,9,.3,.5))(x);
  // Kiefer wie Sicheln
  M(y=>{const P='M40 -112C112 -124 168 -78 162 -6C156 46 106 84 22 92C70 66 104 36 108 4L84 10L100 -24C92 -52 62 -74 32 -84Z';chitin(y,PP(P),'#d8a048',[22,-120,142,212],null,5.4);L(y,'M58 -102C112 -100 148 -66 144 -12C138 26 108 54 70 72',lt('#d8a048',.75),4);fl(y,ell(44,-94,17,15),metall(y,-109,-79,G),4);})(x);
  // Krone
  M(y=>{for(const [d,a,b] of[['M66 -288C92 -340 128 -356 134 -416C162 -352 128 -292 92 -262Z',-416,-262],['M34 -298C44 -360 70 -388 66 -450C100 -384 86 -322 72 -284Z',-450,-284]])fl(y,d,metall(y,a,b,G),4.6);})(x);fl(x,'M-44 -290C-36 -330 -14 -400 0 -500C14 -400 36 -330 44 -290Q0 -318 -44 -290Z',metall(x,-500,-290,G),5);fl(x,'M-104 -254C-70 -306 70 -306 104 -254L96 -232C60 -276 -60 -276 -96 -232Z',metall(x,-300,-232,G),5);stein(x,0,-330,21,'#ff4a1e');M(y=>stein(y,56,-268,9,'#ff8a2e'))(x);},
 // Biene: Sonnenkönigin mit Goldrüstung
 biene:x=>{const c='#4a2410',G='#ffc62e',H='#fff0b0',F='#ffd23a';licht('#fff2c0');gl(x,0,-90,470,'#ffb01e',.55);
  const fluegel=(y,d,cx,cy,box)=>{const P=PP(d);y.save();const g=y.createRadialGradient(cx,cy,10,cx,cy,430);g.addColorStop(0,'rgba(255,250,210,.96)');g.addColorStop(.45,'rgba(255,208,80,.8)');g.addColorStop(1,'rgba(255,138,20,.62)');y.fillStyle=g;y.fill(P);y.clip(P);waben(...box,25,(u,v,p)=>{y.strokeStyle='rgba(150,74,8,.55)';y.lineWidth=3;y.stroke(p);if((u*7+v*3|0)%5===0){y.fillStyle='rgba(255,255,230,.4)';y.fill(p);}});y.restore();y.strokeStyle=OL;y.lineWidth=8;y.lineJoin='round';y.stroke(P);y.strokeStyle=G;y.lineWidth=4;y.stroke(P);};
  M(y=>{fluegel(y,'M54 20C150 -10 330 30 392 110C420 160 380 196 316 182C214 160 110 110 54 50Z',54,30,[50,-10,370,210]);fluegel(y,'M48 -30C120 -190 270 -380 424 -416C488 -424 492 -356 462 -290C404 -160 220 -30 56 18Z',50,0,[40,-430,460,450]);L(y,'M56 -10C170 -130 300 -270 440 -384','#8a4a0a',4);L(y,'M56 6C200 -70 330 -160 440 -280','#8a4a0a',3);})(x);
  // Hinterleib zeigt nach unten, Stachel wie ein Speer
  const A='M0 70C78 70 122 124 114 190C104 262 44 330 0 356C-44 330 -104 262 -114 190C-122 124 -78 70 0 70Z';fl(x,'M-13 330L0 428L13 330Z',metall(x,330,428,'#fff0c0'),4);gl(x,0,410,46,F,.8);
  chitin(x,PP(A),G,[-118,70,236,286],y=>{for(let i=0;i<4;i++){const v=128+i*54;y.fillStyle='#2a120a';y.fill(PP(`M-130 ${v}Q0 ${v+44} 130 ${v}L130 ${v+25}Q0 ${v+72} -130 ${v+25}Z`));y.strokeStyle='rgba(255,250,200,.7)';y.lineWidth=3;y.stroke(PP(`M-130 ${v+28}Q0 ${v+75} 130 ${v+28}`));}},6);M(y=>glanz(y,46,112,34,15,.4,.6))(x);
  M(y=>{glied(y,[[72,40,17],[202,14,16],[262,150,12],[292,372,5]],c,G,{dorn:2.4});glied(y,[[58,78,17],[150,96,16],[182,226,12],[176,376,5]],c,G,{dorn:2.2});})(x);
  // Pelzkragen
  const R=mulberry32(9);for(let k=0;k<3;k++)for(let i=0;i<64;i++){const t=i/64*TAU+R()*.06,r=132-k*30,l=44+R()*20,u=Math.cos(t)*r,v=Math.sin(t)*r*.76-20,q=y=>PP(`M${u-Math.sin(t)*10} ${v+Math.cos(t)*10}L${u+Math.cos(t)*l} ${v+Math.sin(t)*l+10}L${u+Math.sin(t)*10} ${v-Math.cos(t)*10}Z`);fl(x,q(),k===0?'#c87818':k===1?'#f0a828':'#ffd468',k===0?4.4:1.6);}
  // Brustpanzer
  chitin(x,PP('M0 -60C54 -62 96 -34 92 14C88 62 48 104 0 128C-48 104 -88 62 -92 14C-96 -34 -54 -62 0 -60Z'),'#e89a1a',[-94,-62,188,190],y=>waben(-96,-64,196,196,21,(u,v,p)=>{y.strokeStyle='rgba(110,50,6,.5)';y.lineWidth=3;y.stroke(p);}),5.4);M(y=>L(y,'M6 -47C48 -49 82 -26 79 14C76 52 42 88 8 110',H,5))(x);fl(x,wabe(0,24,34),metall(x,-10,58,G),4.6);stein(x,0,24,19,'#ff8a14');
  M(y=>{chitin(y,PP('M70 -40C92 -92 160 -98 188 -56C198 -22 176 10 146 18C110 16 80 -4 70 -40Z'),G,[70,-96,124,116],z=>waben(66,-100,140,130,17,(u,v,p)=>{z.strokeStyle='rgba(120,56,6,.5)';z.lineWidth=2.6;z.stroke(p);}),5);L(y,'M80 -38C100 -80 154 -84 176 -53C182 -28 168 -4 144 5',H,4.5);})(x);
  M(y=>{glied(y,[[138,0,18],[206,92,17],[136,166,10]],c,G,{dorn:2});klinge(y,136,164,-34,48,10,H);})(x);
  // Kopf
  M(y=>{glied(y,[[28,-252,7],[74,-356,8],[176,-398,7],[236,-352,6]],c,G);gl(y,236,-352,40,F,.9);})(x);
  chitin(x,PP('M0 -292C54 -296 104 -270 110 -214C112 -166 74 -112 40 -86L0 -74L-40 -86C-74 -112 -112 -166 -110 -214C-104 -270 -54 -296 0 -292Z'),'#7a3e12',[-112,-296,224,222],y=>{y.fillStyle=G;y.fill(PP('M0 -196L36 -164L28 -92L0 -78L-28 -92L-36 -164Z'));},6);L(x,'M0 -196L36 -164L28 -92M0 -196L-36 -164L-28 -92',OL,4);
  M(y=>{const P=ell(76,-204,34,58,-.28);gl(y,76,-204,90,'#ffb42a',.55);const g=y.createLinearGradient(60,-262,90,-146);g.addColorStop(0,'#2a0e06');g.addColorStop(.55,'#c85a0a');g.addColorStop(1,'#ffe070');fl(y,P,g,5.4);y.save();y.clip(P);waben(36,-270,90,130,8,(u,v,p)=>{y.strokeStyle='rgba(40,10,0,.5)';y.lineWidth=1.6;y.stroke(p);});y.restore();fl(y,ell(66,-236,8,14,-.3),'rgba(255,255,255,.95)',0);L(y,'M114 -246C94 -280 62 -286 26 -240',c,18);L(y,'M112 -250C92 -280 64 -284 30 -244',G,4.4);})(x);
  M(y=>chitin(y,PP('M14 -92C44 -96 56 -72 44 -44C36 -28 18 -22 4 -26C16 -40 16 -60 8 -72Z'),'#c87a20',[4,-96,52,74],null,4.4))(x);
  M(y=>{for(const [d,a,b] of[['M62 -278C96 -312 108 -344 104 -392C140 -344 130 -290 100 -252Z',-392,-252],['M30 -288C52 -334 60 -372 50 -430C92 -376 88 -318 70 -272Z',-430,-272]])fl(y,d,metall(y,a,b,G),4.6);})(x);fl(x,'M-38 -282L-26 -372L0 -476L26 -372L38 -282Q0 -308 -38 -282Z',metall(x,-476,-282,G),5);fl(x,'M-102 -246C-66 -298 66 -298 102 -246L94 -226C58 -268 -58 -268 -94 -226Z',metall(x,-292,-226,G),5);fl(x,wabe(0,-326,24),H,4);fl(x,wabe(0,-326,15),'#ff8a14',3);gl(x,0,-326,70,'#ffa02a',.8);},
 // Spinne: Nachtkönigin aus Silber und Schatten
 spinne:x=>{const c='#33254e',s='#1e1634',G='#cfd4f2',F='#b05aff';licht('#d8c0ff');gl(x,0,-60,470,'#8a3aff',.55);
  M(y=>{y.save();y.globalAlpha=.8;for(let i=0;i<9;i++){const t=-1.5+i*.24;L(y,`M0 -60L${Math.cos(t)*470} ${-60+Math.sin(t)*430}`,'rgba(226,220,255,.55)',2.4);}for(let k=1;k<9;k++){const q=new Path2D();for(let i=0;i<9;i++){const t=-1.5+i*.24,r=k*52,u=Math.cos(t)*r,v=-60+Math.sin(t)*r*.92,m=t-.12;i?q.quadraticCurveTo(Math.cos(m)*r*.88,-60+Math.sin(m)*r*.8,u,v):q.moveTo(u,v);}L(y,q,'rgba(226,220,255,.45)',2);}y.restore();})(x);
  chitin(x,PP('M0 -272C116 -276 220 -176 220 -44C214 70 120 140 0 144C-120 140 -214 70 -220 -44C-220 -176 -116 -276 0 -272Z'),s,[-220,-276,440,420],y=>{for(let i=0;i<60;i++){const t=i*.105,r=214-(i%3)*14;L(y,`M${Math.cos(t)*r} ${-62+Math.sin(t)*r}l${Math.cos(t)*12} ${Math.sin(t)*12}`,'rgba(190,170,255,.4)',2.4);}},6);M(y=>adern(y,'M202 -44C202 -160 120 -246 40 -254M176 -30C172 -120 128 -186 84 -204',F,4))(x);
  M(y=>{for(const q of[[[70,-30,17],[222,-292,16],[356,-196,12],[476,180,4]],[[78,0,17],[292,-176,16],[392,-20,12],[444,340,4]],[[74,34,18],[248,-66,17],[318,100,13],[344,368,5]],[[60,66,18],[176,22,17],[222,180,13],[208,376,5]]]){glied(y,q,c,G,{dorn:2.6});const e=q[3];klinge(y,e[0],e[1]-30,e[0]*.03,48,8,G);}})(x);
  // Schleier aus Seide
  M(y=>{y.save();y.globalAlpha=.82;fl(y,'M20 70C70 90 118 170 128 300L104 280L92 322L70 290L52 336L34 298L10 346Z',metall(y,70,346,'#8a7ac8'),4);y.restore();for(const d of['M34 96C62 150 84 220 92 312','M24 104C44 170 52 240 52 326'])L(y,d,'rgba(240,236,255,.6)',2.2);})(x);
  chitin(x,PP('M0 -70C60 -72 108 -40 104 14C98 66 50 116 0 152C-50 116 -98 66 -104 14C-108 -40 -60 -72 0 -70Z'),c,[-106,-72,212,224],y=>{for(const q of[30,70,106])L(y,`M-104 ${q-36}Q0 ${q+30} 104 ${q-36}`,'rgba(8,2,20,.6)',4);},5.4);M(y=>L(y,'M8 -56C54 -58 92 -32 89 14C84 56 44 98 8 130',G,5.5))(x);
  x.save();const m=ell(0,22,32,32);gl(x,0,22,110,F,.8);fl(x,m,metall(x,-10,54,G),4.6);fl(x,'M8 0A23 23 0 1 0 8 44A28 28 0 0 1 8 0Z','#7a2ae0',3);x.restore();
  M(y=>{chitin(y,PP('M58 -52C78 -112 150 -120 182 -76C190 -38 170 -4 138 6C100 4 68 -14 58 -52Z'),s,[58,-116,130,122],null,5);L(y,'M68 -48C90 -98 144 -104 170 -72C174 -44 160 -18 136 -7',G,5.5);for(const [a,b,l,t] of[[104,-94,78,.12],[142,-94,102,.42],[172,-70,84,.8]]){y.save();y.translate(a,b);y.rotate(t);fl(y,`M-9 6L2 ${-l}L11 6Z`,metall(y,-l,6,G),3.8);y.restore();}})(x);
  M(y=>{glied(y,[[126,-12,15],[196,70,14],[140,150,9]],c,G,{dorn:2.2});klinge(y,140,148,-40,62,10,G);})(x);
  // Kopf mit acht Augen
  chitin(x,PP('M0 -298C58 -300 106 -272 114 -218C116 -168 84 -118 50 -92L0 -84L-50 -92C-84 -118 -116 -168 -114 -218C-106 -272 -58 -300 0 -298Z'),c,[-116,-300,232,216],null,6);M(y=>glanz(y,54,-276,34,9,.35,.5))(x);
  M(y=>{L(y,'M10 -214L52 -168L60 -112','rgba(8,2,20,.55)',5);augeB(y,40,-190,-.3,27,20,'#ff3a78',.38);for(const [a,b,r] of[[84,-214,13],[62,-236,9.5],[30,-240,8]]){gl(y,a,b,r*2,'#ff3a78',.35);fl(y,ell(a,b,r,r),'#ff4a86',4);fl(y,ell(a-r*.2,b+r*.3,r*.5,r*.42),'#ffd0e0',0);}})(x);
  M(y=>{chitin(y,PP('M6 -112C40 -124 66 -104 62 -72C58 -48 38 -38 20 -40C6 -58 2 -84 6 -112Z'),s,[2,-120,64,82],null,5);fl(y,'M22 -52C46 -50 56 -40 52 -14C48 16 34 36 14 54C22 24 22 -6 16 -36Z',metall(y,-52,54,G),4.6);gl(y,15,50,26,'#9aff5a',.9);fl(y,ell(14,60,5,8),'#b4ff6a',2.6);})(x);
  M(y=>{for(const [d,a,b] of[['M74 -278C104 -330 142 -350 164 -424C168 -350 140 -290 104 -250Z',-424,-250],['M46 -290C58 -350 84 -396 84 -470C104 -400 98 -330 80 -274Z',-470,-274],['M20 -294C24 -350 36 -396 34 -452C54 -396 54 -336 48 -288Z',-452,-288]])fl(y,d,metall(y,a,b,G),4.4);})(x);fl(x,'M-20 -294L0 -528L20 -294Q0 -306 -20 -294Z',metall(x,-528,-294,G),5);fl(x,'M-106 -250C-70 -304 70 -304 106 -250L98 -230C60 -274 -60 -274 -98 -230Z',metall(x,-298,-230,G),5);stein(x,0,-318,18,'#a03aff');M(y=>{stein(y,58,-268,8,'#ff4a8a');})(x);}};
// fertiges Bild mit Lichtkante und dunklem Fuß
const CC={};window.machtBild=k=>CC[k]||(CC[k]=(()=>{const c=document.createElement('canvas');c.width=1100;c.height=1040;const x=c.getContext('2d');x.translate(550,570);x.scale(1.02,1.02);MACHT[k](x);
 x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-atop';const g=x.createLinearGradient(0,600,0,970);g.addColorStop(0,'rgba(10,2,16,0)');g.addColorStop(1,'rgba(10,2,16,.5)');x.fillStyle=g;x.fillRect(0,0,1100,1040);return c;})());
window.machtSil=(k,f)=>CC[k+f]||(CC[k+f]=(()=>{const c=document.createElement('canvas');c.width=1100;c.height=1040;const x=c.getContext('2d');x.drawImage(machtBild(k),0,0);x.globalCompositeOperation='source-atop';x.fillStyle=f;x.fillRect(0,0,1100,1040);return c;})());
window.MACHT=MACHT;window.MW={M,L,ell,fl,wabe,metall,stein,TAU};
SEITE.MP=()=>`<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,#3a2140,#0c0710)">`+['ameise','biene','spinne'].map((k,i)=>`<img src="${machtBild(k).toDataURL()}" style="position:absolute;left:${-20+i*395}px;top:80px;width:450px">`).join('')+'</div>';
})();
